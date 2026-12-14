// Feature: Category filter
// Owner: 2414551 (Setup Lead)
// Works on every shop: items live under vendors/{shopId}/menu, and the saved
// selection stores its shopId so each shop keeps its own filter.
// Pure helpers only - no React, no Firebase imports.

export const ALL_CATEGORY = "All";
export const STORAGE_PREFIX = "campuseats:category-filter:";

// Unique, sorted, non-empty categories. Trims so "Rice " and "Rice" match.
export function getCategories(items) {
  const seen = new Set();
  for (const item of items) {
    const category = typeof item?.category === "string" ? item.category.trim() : "";
    if (category) seen.add(category);
  }
  return [...seen].sort((a, b) => a.localeCompare(b));
}

export function filterByCategory(items, category) {
  if (!category || category === ALL_CATEGORY) return [...items];
  return items.filter((item) => (item?.category ?? "").trim() === category);
}

// A saved category can disappear when a vendor edits the menu.
export function resolveCategory(categories, requested) {
  return requested && categories.includes(requested) ? requested : ALL_CATEGORY;
}

export function makeSelection(shopId, category) {
  return { shopId, category: category || ALL_CATEGORY };
}

export function parseSelection(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.shopId !== "string" || typeof parsed.category !== "string") {
      return null;
    }
    return { shopId: parsed.shopId, category: parsed.category || ALL_CATEGORY };
  } catch {
    return null;
  }
}

export function loadSelection(shopId) {
  if (!shopId || typeof window === "undefined" || !window.localStorage) {
    return ALL_CATEGORY;
  }
  try {
    const saved = parseSelection(window.localStorage.getItem(STORAGE_PREFIX + shopId));
    return saved && saved.shopId === shopId ? saved.category : ALL_CATEGORY;
  } catch {
    return ALL_CATEGORY;
  }
}

export function saveSelection(shopId, category) {
  if (!shopId || typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      STORAGE_PREFIX + shopId,
      JSON.stringify(makeSelection(shopId, category)),
    );
  } catch {
    // Storage blocked or full: filtering still works, it just is not remembered.
  }
}
