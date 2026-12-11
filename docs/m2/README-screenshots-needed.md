# Week 7 M2 screenshots — capture guide

Save the four PNGs below in this folder (`docs/m2/`) with these exact filenames.
Every screenshot must show my own shop (404 Kafe) and my own Firebase project (`s3-team-locke`).

Prerequisites (manual Console steps, done once):

1. Run the app locally (`npm run dev`), log in once so `users/{uid}` is created as `student`,
   then in Firestore → Data set my account's `role` to `admin`.
2. Register/log in a second test account, set its `users/{uid}.role` to `vendor` in Console,
   and set `vendors/{404 Kafe doc}.ownerUid` to that account's uid.
3. As a student account, place an order from 404 Kafe (needed for the dashboard + playground shots).

## fig-1-3-vendor-dashboard.png

- Log in as the vendor test account, open `/dashboard`.
- Screenshot showing the 404 Kafe dashboard: menu items (with Available/Delete controls)
  and at least one incoming order with its status/Mark button.

## fig-2-1-playground-allowed.png

- Firebase Console → Firestore Database → Rules → Rules Playground.
- Simulate a **get** on `/orders/{an order placed by the student account}` with
  Authenticated access using that student's uid.
- Expected: **Allowed**. Screenshot the simulation request + allowed result.

## fig-2-2-playground-denied.png

- Rules Playground → simulate an **update** on `/vendors/{vendorId}/menu/{itemId}`
  (change `price`) as an authenticated student (not the stall owner, not admin).
- Expected: **Denied**. Screenshot the simulation request + denied result.

## fig-3-2-feature-rule.png

- Rules Playground → simulate an **update** on `/vendors/{vendorId}/menu/{itemId}`
  (change `category`, my personal feature field) as an authenticated student.
- Expected: **Denied**. Screenshot the simulation request + denied result.
