# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1
- Tool(s): None
- What I asked for:
- What I kept, changed or rejected, and why:
- One thing the AI got wrong and how I fixed it:

## Week 2
- Tool(s): None
- What I asked for:
- What I kept, changed or rejected, and why:
- One thing the AI got wrong and how I fixed it:

## Week 3
- Tool(s): Claude Ai
- What I asked for: Help assisting with my Week 3 cart, checkout form, and personal feature. My matric number ends in 1, so the personal feature was filtering menu items by category.
- What I kept, changed or rejected, and why: I kept the category buttons, active-category highlight, and “All” reset. I also added working cart quantity and remove controls, derived totals, and controlled checkout fields with validation so orders only submit with valid details.
- One thing the AI got wrong and how I fixed it: The first category-filter version did not reset the selected category when switching vendors. I fixed this by giving the menu component a key based on the selected vendor ID.

## Week 4
- Tool(s): AI assistance
- What I asked for: Help assisting with custom hooks (useLocalStorage, useVendors, useCart), CartContext + CartProvider, Layout with Outlet, five pages with routes.
- What I kept, changed or rejected, and why: I kept the lab's folder structure (src/hooks, src/context, src/pages) and moved CartPage.jsx into pages/. I changed App.jsx to use BrowserRouter + Routes + CartProvider instead of local state, removed all prop-drilling from MenuList/Header/VendorCard, and added category filter buttons on VendorPage that update the URL search params. I rejected passing cart/count handlers as props and used useCart() everywhere instead.
- One thing the AI got wrong and how I fixed it: The first VendorPage filter used params.set() directly, which does not trigger navigation. I fixed it by destructuring setParams from useSearchParams() and calling setParams({ cat: ... }) on button click. Also fixed an ESLint rule about calling setState directly in an effect by wrapping the fetch in an async function inside useEffect.

## Week 5
- Tool(s): Gemini And Claude
- What I asked for: Help implementing Lab 5 Firebase setup and authentication, fix connection with firebase error, help adding forgot password feature
- What I kept, changed or rejected, and why: I kept the Firebase configuration, email/password authentication
- One thing the AI got wrong and how I fixed it: The first dependency edit duplicated the Firebase entry after npm added it automatically. I removed the duplicate and verified the lockfile, lint, and production build.

## Week 6
- Tool(s): Claude, ChatGPT, Gemini
- What I asked for: Help with Firebase and fixing bugs in my Firestore code.
- What I kept, changed or rejected, and why: I kept the fixes that helped my app work with Firestore.
- One thing the AI got wrong and how I fixed it: I fixed some bugs in the Firestore listeners and checked that the app still built.

## Milestone 2
**Owner:** 2413839

- **Tool(s):** QWEN
- **What I asked for:** Help building the Favourites feature (Feature 9) for Milestone 2. I asked for the Firestore security rules, the React UI for a toggle button, and how to structure the data so it works across all shops.
- **What I kept, changed or rejected, and why:** I kept the Firestore subcollection structure (`users/{uid}/favourites`) and the security rule that restricts read/write access to the logged-in user. I changed the UI design from emojis to standard text characters (`♥` / `♡`) for a more minimalistic look. 
- **One thing the AI got wrong and how I fixed it:** The AI initially suggested using `useParams` to get the `shopId` from the URL, which caused a "Failed to resolve import" error. I fixed this by manually passing the `shopId` as a prop through the component chain.

## Week 7
**Owner:** 2414551

- **Tool(s):** OpenCode (AI coding assistant) and the Firebase CLI
- **What I asked for:** Checked the group setup tasks against the code (untrack `.env.local`/`node_modules`/`dist`, README members table, protect `main`), removed the category filter feature, checked the current code against the Week 6 and Week 7 lab sheets, and synced my branch with the Week 7 code merged to `main`.
- **What I kept, changed or rejected, and why:** I kept the Week 7 roles, vendor dashboard, admin approval and security rules code merged from my teammate's PR instead of rewriting it, and verified the app still builds. I rejected deploying the merged rules and Hosting mid-task when I stopped it, and rolled the deployed rules back to the previously published set.
- **One thing the AI got wrong and how I fixed it:** The AI ran a revert command in the wrong working directory, so nothing was changed and it had to be re-run in the repo folder. Branch switching in GitHub Desktop also discarded in-progress edits twice, which we fixed by settling on one branch and re-applying them.