// Feature: Category filter
// Owner: 2414551 (Setup Lead)
// Hook for the vendor page. Takes any shopId, so it works on every shop, and
// remembers one selected category per shop.
// Week 9 digit-1 step: a `?cat=` URL param (e.g. from the manifest shortcut
// "/vendor/2414551-kafe-404?cat=Drinks") wins over the saved selection.
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  ALL_CATEGORY,
  filterByCategory,
  getCategories,
  loadSelection,
  resolveCategory,
  saveSelection,
} from "./categoryFilter.js";

export function useCategoryFilter(shopId, menu) {
  const categories = useMemo(() => getCategories(menu), [menu]);
  const [chosenByShop, setChosenByShop] = useState({});
  const [searchParams] = useSearchParams();
  const urlCategory = searchParams.get("cat");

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

  return { categories, activeCategory, filteredItems, selectCategory };
}

export { ALL_CATEGORY };
