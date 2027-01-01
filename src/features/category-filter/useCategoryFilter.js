// Feature: Category filter
// Owner: 2414551 · 2414551 (Setup Lead)
// Hook for the vendor page. Takes any shopId, so it works on every shop, and
// remembers one selected category per shop.
// Week 9 digit-1 step: a `?cat=` URL param (e.g. from the manifest shortcut
// "/vendor/2414551-kafe-404?cat=Drinks") wins over the saved selection.
// GP PWA Guide B1 Option A: the 404 Kafe category list is loaded over HTTP
// from /data/category-filter.json so the service worker can cache it
// (category-filter-data). Offline + never loaded before -> categories = [].
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  ALL_CATEGORY,
  filterByCategory,
  getCategories,
  loadSelection,
  resolveCategory,
  saveSelection,
} from "./categoryFilter.js";

export function useCategoryFilter(shopId, menu, menuFromCache = false) {
  const [chosenByShop, setChosenByShop] = useState({});
  const [searchParams] = useSearchParams();
  const urlCategory = searchParams.get("cat");
  const [knownCategories, setKnownCategories] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/category-filter.json")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data?.categories)) {
          setKnownCategories(data.categories);
        }
      })
      .catch(() => {
        // Offline and never loaded before: fall back to menu-derived labels.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const menuCategories = useMemo(() => getCategories(menu), [menu]);
  // Prefer the HTTP data file (cached offline); merge so live menu edits show.
  const categories = useMemo(
    () => [...new Set([...knownCategories, ...menuCategories])].sort((a, b) => a.localeCompare(b)),
    [knownCategories, menuCategories],
  );

  const requested =
    urlCategory ??
    (shopId in chosenByShop ? chosenByShop[shopId] : loadSelection(shopId));
  const activeCategory = resolveCategory(categories, requested);

  const filteredItems = useMemo(
    () => filterByCategory(menu, activeCategory),
    [menu, activeCategory],
  );

  function selectCategory(category) {
    saveSelection(shopId, category);
    setChosenByShop((prev) => ({ ...prev, [shopId]: category }));
  }

  // GP PWA Guide B2.1 (Owner 2414551): reads use includeMetadataChanges in
  // services/vendors.js; the flag arrives here via useVendor so this hook
  // (in src/features/category-filter/) owns the offline note decision.
  const showSavedCopyNote = Boolean(menuFromCache);

  return {
    categories,
    activeCategory,
    filteredItems,
    selectCategory,
    showSavedCopyNote,
  };
}

export { ALL_CATEGORY };
