# Week 1 reflection
1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
Imperative (plain JS) is giving step-by-step DOM instructions manually. Declarative (React) is just describing what you want on screen and letting React handle updating the DOM.

2. Why must a component name start with a capital letter?
So React knows it’s a custom component. Lowercase tags (<div>, <button>) are read as standard HTML elements.

3. What does a fragment <>...</> do, and why not just use a <div>?
Fragments group elements without adding extra HTML tags to the actual page. Using a <div> instead can mess up CSS layouts.

4. Name one benefit of splitting the UI into small components.
Reusability. The same component can be used in multiple places without rewriting code, and it makes finding bugs way easier.

# Week 6 reflection

1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page.
When I click Place order, CheckoutForm validates the name, Mahallah, and pickup time before calling CartPage's handlePlaceOrder. The handler calls placeOrders with the signed-in user, cart, and checkout details. placeOrders groups cart lines by vendor, creates one order document per vendor in a Firestore batch, and commits the batch with serverTimestamp and status Received. CartPage clears the local cart and navigates to OrdersPage. OrdersPage's useMyOrders listener receives the new document through onSnapshot and renders it without calling setOrders because Firestore is the source of truth.

2. Why is orders a top-level collection, and why does each order copy vendorName and each item's name and price instead of storing only IDs?
The orders collection is top-level because orders belong to users and need to be queried directly by studentUid. A top-level collection also keeps order history independent from a vendor document that may change later. Copying vendorName and item details preserves the receipt as it was placed, even if a vendor renames an item or changes its price. The IDs remain useful for reference, while the copied values make the order immediately readable.

3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it?
My personal feature is category filtering, so the category value is stored in each menu document at `vendors/{vendorId}/menu/{itemId}` under the `category` field. The live filtered query is created in `src/services/vendors.js` with `query(menuRef, where('category', '==', category))`. When “All” is selected, the query uses the full menu collection instead.

# Week 7 reflection

1. Copy one rule from your `firestore.rules` (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.

The order create rule in our `firestore.rules` is: `allow create: if signedIn() && request.resource.data.studentUid == request.auth.uid && request.resource.data.status == 'Received' && request.resource.data.vendorOwnerUid == vendorOwner(request.resource.data.vendorId);`. The `signedIn()` condition means only a logged-in user can even try to create an order, so anonymous writes are rejected immediately. The `studentUid == request.auth.uid` condition means the order must belong to the account that is sending it, so a student cannot create fake orders in another student's name. The `status == 'Received'` condition stops anyone creating an order that pretends to already be `Preparing` or `Collected`. The last condition calls the `vendorOwner()` helper, which reads the vendor document and returns its `ownerUid`, so `vendorOwnerUid` on the order must match the real owner of that stall. All four conditions must be true together, and if any one fails Firestore returns `permission-denied` before anything is written.

2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

The rules now decide access for every collection instead of letting any signed-in user do anything. Students can only fully control their own account document and their own orders, vendors can only manage their own stall and its menu, and only an admin can approve shops, delete accounts or shops, and change another user's role. The table below summarises who can read and write each path under our published rules.

| Path | Who can read | Who can write |
|---|---|---|
| `users/{uid}` | The user themselves, or an admin | Create: only yourself, with `role == 'student'`. Update: yourself (role unchanged) or admin. Delete: admin only |
| `users/{uid}/favourites/{favId}` | Only that user | Only that user |
| `vendors/{vendorId}` | Anyone if `approved == true`; otherwise the owner or an admin | Create: admin, or a signed-in user as owner with `approved == false`. Update: admin, or owner keeping `approved` and `ownerUid` unchanged. Delete: admin only |
| `vendors/{vendorId}/menu/{itemId}` | Anyone | Admin, or the stall owner (`vendorOwner(vendorId) == request.auth.uid`) |
| `orders/{orderId}` | Signed-in student who placed it, the vendor owner, or admin | Create: signed-in student with `status == 'Received'` and correct `vendorOwnerUid`. Update: vendor (status only), student (pickup time only, while `Received`), or admin. Delete: student, own order, while `Received` only |

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?

Hiding a button in React only changes what the page looks like, because all of the app code still runs in the student's own browser. A student can open the browser console with F12 and call Firestore directly with the same SDK and their own login, completely bypassing the dashboard UI and its buttons. What actually stops them is the Firestore security rules, which Google checks on the server for every single request before any data is read or written. For a menu item, the write rule only passes if the requester is an admin or their uid matches the `ownerUid` stored on the vendor document, so a student's `updateDoc` on price fails with `permission-denied`. The `RoleRoute` guard and hidden links are only there to make the UI tidy and guide users to the right pages; they are not security by themselves.

## Week 7 screenshots (docs/m2/)

Captured from my own shop (404 Kafe) and my own Firebase project (`s3-team-locke`); see `docs/m2/README-screenshots-needed.md` for how each Rules Playground simulation was set up.

