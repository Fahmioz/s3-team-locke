# Group 8 Team Locke

**Live app:** https://s3-team-locke.web.app

**Members:**

- [Matric No. 1 : 2414551]
- [Matric No. 2 : 2411601]
- [Matric No. 3 : 2415935]
- [Matric No. 4 : 2410493]
- [Matric No. 5 : 2413839]

| matric  | role   | shop                          | feature                                            | branch            | folder                             |
| :------ | :----- | :---------------------------- | :------------------------------------------------- | :---------------- | :--------------------------------- |
| 2414551 | Lead   | 404 Kafe                      | Filter by category (`2414551-kafe-404`)            | `shop-2414551`    | `src/features/category-filter/`    |
| 2411601 | Member | Ayam Gepuk King               | Ratings and reviews (`2411601-ayam-gepuk-king`)    | `shop-2411601`    | `src/features/ratings-and-reviews` |
| 2415935 | Member | Lim Chinese Muslim Restaurant | Queue estimator (`2415935-chinese-restaurant`)     | `shop-2415935`    | `src/features/queue-estimator`     |
| 2410493 | Member | Jazz Coffee                   | Promotions (`2410493-jazz-coffee`)                 | `shop-2410493`    | `src/features/promos/`             |
| 2413839 | Member | The Savory Bakery             | Favourites (`2413839-my-restaurant`)               | `shop-2413839`    | `src/features/favourites`          |

**v1.0 submission status**

## Offline behaviour (v1.1)

| What | Handled by | Strategy / behaviour | Owner |
|---|---|---|---|
| App shell (HTML, JS, CSS, icons) | Precache | Precache | Setup lead (2414551) |
| Page URLs (`/vendor/:id`, `/orders`) | navigateFallback | `index.html` | Setup lead (2414551) |
| `/__/auth/` (Google sign-in) | Denylist | Network only | Setup lead (2414551) |
| Menu photos | `menu-images` | CacheFirst | Setup lead (2414551) |
| Firestore data | Firestore cache | Cached reads, queued writes | Setup lead (2414551) |
| Log-in / register | Disabled offline | "You need a connection to log in." | Setup lead (2414551) |
| Category list (404 Kafe) | `category-filter-data` (`/data/category-filter.json`) | StaleWhileRevalidate | 2414551 |
| Category screen (vendor page) | Firestore cache | Saved copy note when from cache | 2414551 |
| Favourites list | favourites-data ( /data/favourites.json ) | StaleWhileRevalidate + Firestore cache (queued writes) | 2413839 |
| Favourites screen | Firestore cache | Saved copy note when from cache, "Saved on this device" while a favourite write is queued | 2413839 |
| Promotions tips | `promos-data` (`/data/promos.json`) | StaleWhileRevalidate | 2410493 |
| Promotions screen | Firestore cache | Saved copy note, vendor changes queued ("Waiting to send"), applying a code disabled offline | 2410493 |
| Queue preparation time| `queue-estimator-data` (`/data/queue-estimator.json`) | StaleWhileRevalidate | 2415935 |
| Queue estimates (student/vendor) | Firestore cache | Cached reads, saved copy note when from cache | 2415935 |
| Reviews heading | `ratings-and-reviews-data` (`/data/ratings-and-reviews.json`) | StaleWhileRevalidate | 2411601 |
| Reviews screen | Firestore cache | Saved copy note when from cache, new review queued ("Waiting to send") | 2411601 |

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
