# Group 8 Team Locke

**Members:**

- [Matric No. 1 : 2414551]
- [Matric No. 2 : 2411601]
- [Matric No. 3 : 2415935]
- [Matric No. 4 : 2410493]

| matric  | shop                          | feature                                            | folder                          |
| :------ | :---------------------------- | :------------------------------------------------- | :------------------------------ |
| 2414551 | 404 Kafe                      | Filter by category (`2414551-kafe-404`)            | `src/features/category-filter/` |
| 2411601 | Ayam Gepuk King               | Ratings and reviews (`2411601-ayam-gepuk-king`)    | `public/api`                    |
| 2415935 | Lim Chinese Muslim Restaurant | Queue estimator (`2415935-chinese-restaurant`)     | `src/features/queue-estimator`  |
| 2413839 | The Savory Bakery             | Favourites (`2413839-the-savory-bakery`)           | `src/features/favourites/`      |
| 2410493 | Jazz Coffee                   | Opening hours and sold out (`2410493-jazz-coffee`) | `src/features/availability/`    |

## Shop Owner Demo Credentials *(updated by 2410493)*

Each shop only shows owner management controls (opening hours, shop open/closed toggle, and item sold-out toggles) when signed in with its registered `ownerEmail`. All demo owner accounts share the password `campuseats`:

| Shop                          | Owner Email                              | Password     |
| :---------------------------- | :--------------------------------------- | :----------- |
| 404 Kafe                      | `404kafe@gmail.com`                      | `campuseats` |
| Ayam Gepuk King               | `ayamgepukking@gmail.com`                | `campuseats` |
| Lim Chinese Muslim Restaurant | `limchinesemuslimrestaurant@gmail.com`   | `campuseats` |
| Jazz Coffee                   | `jazzcoffee@gmail.com`                   | `campuseats` |
| Makcik Nasi Lemak             | `makciknasilemak@gmail.com`              | `campuseats` |

> **Note:** Sign in before visiting `/seed` to load demo data into Firestore.

## Post-Merge Security Note — Firestore Rules *(updated by 2410493)*

Currently, Firestore `update` rules on `/vendors/{vendorId}` and `/vendors/{vendorId}/menu/{itemId}` allow any authenticated user (`request.auth != null`) so team members can freely re-seed demo data during development.

**After all team branches are merged and final seeding is complete**, tighten the rules in **Firebase Console → Firestore Database → Rules**:
- `/vendors/{vendorId}`: `allow update: if isVendorOwner(resource.data);`
- `/vendors/{vendorId}/menu/{itemId}`: `allow update: if isVendorOwner(get(/databases/$(database)/documents/vendors/$(vendorId)).data);`

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite-plugin-react/blob/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.