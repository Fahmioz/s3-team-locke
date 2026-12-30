# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Milestone 1

**Owner:** 2414551 (Setup Lead)

- **Tool(s):** OpenCode
- **What I asked for:** Help setting up the group project
- **What I kept, changed or rejected, and why:** I kept the Week 6 base code as the starting point for the group project.
- **One thing the AI got wrong and how I fixed it:** none

## Milestone 2

**Owner:** 2413839

- **Tool(s):** QWEN
- **What I asked for:** Help building the Favourites feature (Feature 9) for Milestone 2. I asked for the Firestore security rules, the React UI for a toggle button, and how to structure the data so it works across all shops.
- **What I kept, changed or rejected, and why:** I kept the Firestore subcollection structure (`users/{uid}/favourites`) and the security rule that restricts read/write access to the logged-in user. I changed the UI design from emojis to standard text characters (`♥` / `♡`) for a more minimalistic look.
- **One thing the AI got wrong and how I fixed it:** The AI initially suggested using `useParams` to get the `shopId` from the URL, which caused a "Failed to resolve import" error. I fixed this by manually passing the `shopId` as a prop through the component chain.

## Milestone 3

**Owner:** 2415935

- **Tool(s):** ChatGPT
- **What I asked for:** Troubleshooting Firestore permission errors when seeding vendor and fixing issues with missing vendor cards on the home page. Also i asked for help with Git merging conflict
- **What I kept, changed or rejected, and why:** changed the vendor seeding function by adding approved: true to the vendor documents. This was necessary because my subscribeToVendors() function only retrieves vendors where the approved field is true. Also, I kept the AI's suggestion for resolving the Git issues.
- **One thing the AI got wrong and how I fixed it:** When vendor cards were not appearing on the homepage, the AI initially suggested temporarily removing the approved == true filter from subscribeToVendors() so that all vendors could be displayed. But the seeding function did not include the approved field. Which is why the vendors weren't showing. I fixed this by modifying seedDemoData() to automatically add approved: true when creating demo vendor documents.

## Milestone 4

**Owner:** 2414551 (Setup Lead)

- **Tool(s):** OpenCode
- **What I asked for:** Help with group setup tasks, Week 7 roles integration, and Week 8 performance, tests and Hosting deploy.
- **What I kept, changed or rejected, and why:** Kept my teammate's Week 7 code and the lab tests/deploy approach. Rejected an early rules/Hosting deploy and rolled it back until Week 8.
- **One thing the AI got wrong and how I fixed it:** It ran a command in the wrong folder (system32) , nothing changed, so we re-ran it in the repo.

## Milestone 5

**Owner:** 2414551 (Setup Lead)

- **Tool(s):** OpenCode
- **What I asked for:** Help building my individual feature (filter category)
- **What I kept, changed or rejected, and why:** I kept the pure `filterByCategory` function and the sorted category list, but moved them out of `src/features.js` into `src/features/category-filter/` with a header comment on every file.
- **One thing the AI got wrong and how I fixed it:** Nonee

## Milestone 6

**Owner:** 2415935

- **Tool(s):** ChatGPT
- **What I asked for:** Help with the featue: Queue Estimator
- **What I kept, changed or rejected, and why:** I kept the suggested queue calculation logic, React components and custom hooks and the Firestore security rules
- **One thing the AI got wrong and how I fixed it:** The tests for queue calculation had two errors at first because the expected order of timestamps did not match the sorting logic. I corrected the timestamp so that older orders appears first. After fizing, all tests passed.

## Milestone 7

**Owner:** 2410493

- **Tool(s):** Gemini, Claude
- **What I asked for:** Help setting up the Firestore rules, promo validation helpers, duplicate-code prevention, and component structure for my Promotions feature (`src/features/promos/`).
- **What I kept, changed or rejected, and why:**
  - **What I kept:** I kept the top-level `promos` collection structure (`shopId`, `code`, `discountType`, `discountValue`, `minSpend`, `active`), the discount calculation helper (`calculateDiscount`), and strict vendor isolation (`promo.shopId === shopId`) so a voucher from one vendor cannot be applied to another vendor's items.
  - **What I changed (added total limit, 1-use-per-person guard, exact VIP voucher counts, and duplicate-code prevention):**
    - The initial AI validation helper only checked `active` and `minSpend`, allowing a single student to repeatedly redeem a limited promo. I updated the logic (`description`, `maxUses`, and `grantedVouchers: [{ email, uses }]`) so non-VIP students are limited to 1 use per person up to the public `maxUses` cap, while VIP students can redeem up to their exact granted voucher count.
    - Added case-insensitive duplicate promo code checks (`.trim().toUpperCase()`) in both `PromoManager.jsx` and `createPromo()` in `usePromos.js` so vendors cannot create duplicate codes within the same shop.
    - Restricted student write access on `/promos/{promoId}` in `firestore.rules` so students can **only** atomically increment `publicUsedCount` by `+1` on active promos during checkout, keeping all other promo fields strictly vendor/admin-write-only without exposing other students' private `/orders`:
      ```javascript
      allow update: if isAdmin()
        || (signedIn() && shopOwner(resource.data.shopId) == request.auth.uid)
        || (
          signedIn()
          && resource.data.active == true
          && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['publicUsedCount'])
          && request.resource.data.publicUsedCount == resource.data.publicUsedCount + 1
        );
      ```
  - **What I rejected:** I rejected allowing students general write/update access to `promos` or client-side-only duplicate checks, enforcing both Firestore-level duplicate queries and field-level `affectedKeys()` rules instead.
- **One thing the AI got wrong and how I fixed it:** In `firestore.rules`, the AI treated `shopOwner(shopId)` as returning a boolean (`true`/`false`), whereas in our project's `firestore.rules` `shopOwner(shopId)` returns the vendor's `ownerUid` string. I fixed the rule by explicitly comparing it to `request.auth.uid`:
  - _AI's version (caused rule failure):_ `allow create: if signedIn() && shopOwner(request.resource.data.shopId);`
  - _My fix:_ `allow create: if signedIn() && shopOwner(request.resource.data.shopId) == request.auth.uid;`

## Milestone 8

**Owner:** 2411601

- **Tool(s):** Qwen AI
- **What I asked for:** Help with the featue: Ratings and review
- **What I kept, changed or rejected, and why:** I kept the suggested ratings and reviews test playground
- **One thing the AI got wrong and how I fixed it:** The typical like capital C in "Collection" makes the files unable to run. I need to overlook it.

## Milestone week 11

**Owner:** 2413839

- **Tool(s):** QWEN
- **What I asked for:** I asked how to enable Firestore offline persistence in the group `firebase.js`, how to build the `OfflineBanner` using `useSyncExternalStore`, and how to add my Favourites caching route to `vite.config.js`.
- **What I kept, changed or rejected, and why:** I kept the `persistentLocalCache` setup for the whole app and the banner component. I added a `CacheFirst` runtime caching route for the Favourites images.
- **One thing the AI got wrong and how I fixed it:** The AI initially just gave me a caching route for Favourites, but I realized (and the AI confirmed) that the actual Favourites _data_ relies on Firestore persistence, not just the Workbox route, because the heart icon is inline text and the data is in Firestore. I also had to fix a bug where I accidentally broke the app by adding `{v10}` to the footer instead of just the text `v10`, which caused a "v10 is not defined" crash.

## Milestone week 10

**Owner:** 2414551

- **Tool(s):** OpenCode (Muse Ember)
- **What I asked for:** Add my own Week 10 caching route for the Category filter in `vite.config.js` with the `Feature: Category filter · owner 2414551` comment, plus the Week 9 digit-1 manifest shortcut (`/vendor/2414551-kafe-404?cat=Drinks`) and an offline-reload screenshot proof.
- **What I kept, changed or rejected, and why:** I kept a `NetworkFirst` runtime route (`category-filter-pages`, 3s timeout) for `/` and `/vendor/*` instead of copy-pasting the image `CacheFirst` route — the menu itself is Firestore data served by the persistent cache from Week 11, so the Workbox route only needs to guarantee a fresh shell online and fall back to the precached `index.html` offline. I kept the `?cat=` param winning over the saved per-shop selection so the long-press shortcut always lands filtered.
- **One thing the AI got wrong and how I fixed it:** Headless-Chrome screenshots first showed only the "Loading CampusEats…" shell — the app never booted. The cause was the clean worktree missing `.env.local`, so Firebase Auth threw `auth/invalid-api-key` before React mounted. I copied the (gitignored, public `VITE_*`) env file into the worktree, rebuilt, and re-captured: online visit, online reload, and offline reload with the preview server stopped all render the Drinks-filtered 404 Kafe page.

## Milestone 9 (PWA)

**Owner:** 2415935

- **Tool(s):** ChatGPT
- **What I asked for:** I asked for help with implementing the offline support for my Queue Estimator feature by adding a caching route in vite.config.js, updating the feature to display cached queue estimates when offline, and adding a message to inform users when the displayed information comes from a saved copy.
- **What I kept, changed or rejected, and why:** I kept the StaleWhileRevalidate runtime caching strategy for /data/queue-estimator.json so the preparation time configuration can be used offline while still being updated when online. I also kept the Firestore snapshot metadata checks using snapshot.metadata.fromCache to identify cached data and display a notice that the information may be outdated.
- **One thing the AI got wrong and how I fixed it:** The AI used the wrong order identifier when matching queue estimates, which caused an empty document path error. I corrected it to use the Firestore document ID (order.id), then rebuilt and tested the feature online and offline to confirm that the Queue Estimator could still display the saved queue information.

## Milestone week 11 (PWA Guide alignment)

**Owner:** 2414551

- **Tool(s):** OpenCode (Muse Ember)
- **What I asked for:** Align my Category filter + lead work to the GP PWA v1.1 Guide: switch my route to Option A (public/data/category-filter.json + StaleWhileRevalidate), add the B2 fromCache note, disable log-in offline, and seed the README Offline behaviour table.
- **What I kept, changed or rejected, and why:** I replaced the localhost-only NetworkFirst page route with the Option A data route so it actually fires on the live origin; menu data still comes from Firestore, with includeMetadataChanges surfaced as 'Saved copy from your last visit.'
- **One thing the AI got wrong and how I fixed it:** N/A - verified by tests (47/47), build (precache 18, category-filter-data in sw.js), and an offline capture showing the cache note + disabled log-in.
