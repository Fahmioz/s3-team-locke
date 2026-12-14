# Feature: Category filter · owner 2414551

Filter a vendor menu by category. The same code works on **every shop** because the
vendor page passes its route `shopId` into the feature, and each shop remembers
its own selection.

## Where the code is

| File | Purpose |
| --- | --- |
| `src/features/category-filter/categoryFilter.js` | Pure helpers: `getCategories`, `filterByCategory`, `resolveCategory`, per-shop save/load |
| `src/features/category-filter/useCategoryFilter.js` | Hook: categories, active category, filtered items, `selectCategory` |
| `src/features/category-filter/CategoryFilter.jsx` | Pill buttons with `aria-pressed`, `data-shop-id` |
| `src/features/category-filter/index.js` | Public exports |
| `src/pages/VendorPage.jsx` | Wires the feature to `vendors/{shopId}/menu` |
| `src/__tests__/categoryFilter.test.js` | 9 unit tests |
| `src/__tests__/CategoryFilter.test.jsx` | 3 component tests |

Every file in the feature folder starts with `// Feature: Category filter` and
`// Owner: 2414551` in the first 6 lines.

## How shopId is stored

Firestore path: `vendors/{shopId}/menu/{itemId}`. Each item has a `category`
field. The selected category is saved in localStorage as:

```json
{ "shopId": "2414551-kafe-404", "category": "Rice" }
```

under the key `campuseats:category-filter:<shopId>`. `loadSelection` ignores a
saved value whose `shopId` does not match, and `resolveCategory` falls back to
`All` if the category was removed from the menu.

## Firestore rule

The rule block is in `firestore.rules` under `match /vendors/{vendorId}`:

```
// FEATURE: CATEGORY FILTER · OWNER 2414551
match /menu/{itemId} {
  allow read: if true;
  allow write: if isAdmin()
    || (signedIn() && shopOwner(vendorId) == request.auth.uid);
}
```

`shopOwner(shopId)` reads `vendors/{shopId}.ownerUid`, so no uid is hard-coded.

## Rules Playground tests (screenshot both)

Open Firebase Console → Firestore → **Rules** → **Rules Playground**.

### 1. Denied: vendor A changes shop B (expected: DENY)

- **Authenticated** as the account that owns `2414551-kafe-404` (404 Kafe).
- **Location:** `vendors/2413839-my-restaurant/menu/test-item`
- **Operation:** `create`
- **Request data:**
  ```json
  { "name": "Test", "category": "Bread", "price": 3, "available": true }
  ```
- Run → **Denied**. Save screenshot as `rules-denied-vendor-a-shop-b.png`.

### 2. Allowed: owner changes own shop (expected: ALLOW)

- Same account, still owner of `2414551-kafe-404`.
- **Location:** `vendors/2414551-kafe-404/menu/test-item`
- **Operation:** `create`
- **Request data:** same JSON as above.
- Run → **Allowed**. Save screenshot as `rules-allowed-own-shop.png`.

Put screenshots in this folder.

## Manual tests (screenshot each)

| # | Who | Shop | Steps | Expected |
| --- | --- | --- | --- | --- |
| 1 | Student | Own shop (`2414551-kafe-404`) | Open shop, click a category | Only that category's cards; active pill filled |
| 2 | Student | Groupmate shop (`2413839-my-restaurant`) | Same | Filter works there too |
| 3 | Vendor | Own shop | Dashboard → add an item with a new category, view shop | New category appears as a pill |
| 4 | Vendor | Groupmate shop | Open groupmate shop | Category list mirrors that shop's menu |
| 5 | Any | Both shops | Pick a category on shop A, open shop B, return to A | Each shop keeps its own selection |

The automated tests already cover an unknown category, a removed category, and
a groupmate's `shopId`.
