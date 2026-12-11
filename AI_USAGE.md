# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).


## Milestone 1
**Owner:** 2414551 (Setup Lead)

- **Tool(s):** 
- **What I asked for:** 
- **What I kept, changed or rejected, and why:** 
- **One thing the AI got wrong and how I fixed it:**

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
- **What I kept, changed or rejected, and why:**  changed the vendor seeding function by adding approved: true to the vendor documents. This was necessary because my subscribeToVendors() function only retrieves vendors where the approved field is true. Also, I kept the AI's suggestion for resolving the Git issues.
- **One thing the AI got wrong and how I fixed it:** When vendor cards were not appearing on the homepage, the AI initially suggested temporarily removing the approved == true filter from subscribeToVendors() so that all vendors could be displayed. But the seeding function did not include the approved field. Which is why the vendors weren't showing. I fixed this by modifying seedDemoData() to automatically add approved: true when creating demo vendor documents.

## Milestone 4
**Owner:** 2414551 (Setup Lead)

- **Tool(s):** 
- **What I asked for:** 
- **What I kept, changed or rejected, and why:** 
- **One thing the AI got wrong and how I fixed it:**

