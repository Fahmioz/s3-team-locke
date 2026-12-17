// Feature: Category filter
// Owner: 2414551 (Setup Lead)
import { beforeEach, describe, expect, it } from "vitest";
import {
  ALL_CATEGORY,
  STORAGE_PREFIX,
  filterByCategory,
  getCategories,
  loadSelection,
  parseSelection,
  resolveCategory,
  saveSelection,
} from "../features/category-filter/categoryFilter.js";

const menu = [
  { id: "1", name: "Nasi Lemak", category: "Rice" },
  { id: "2", name: "Mee Goreng", category: "Noodles" },
  { id: "3", name: "Nasi Ayam", category: " Rice " },
  { id: "4", name: "Teh Tarik" },
];

describe("getCategories", () => {
  it("returns unique, sorted, trimmed categories and skips missing ones", () => {
    expect(getCategories(menu)).toEqual(["Noodles", "Rice"]);
  });
});

describe("filterByCategory", () => {
  it("returns only items in the chosen category", () => {
    expect(filterByCategory(menu, "Rice").map((i) => i.id)).toEqual(["1", "3"]);
  });

  it("returns everything for All or an empty selection", () => {
    expect(filterByCategory(menu, ALL_CATEGORY)).toEqual(menu);
    expect(filterByCategory(menu, "")).toEqual(menu);
  });

  it("returns an empty list for an unknown category", () => {
    expect(filterByCategory(menu, "Dessert")).toEqual([]);
  });
});

describe("resolveCategory", () => {
  it("keeps a category that still exists", () => {
    expect(resolveCategory(["Rice", "Drinks"], "Drinks")).toBe("Drinks");
  });

  it("falls back to All when the saved category was removed", () => {
    expect(resolveCategory(["Rice"], "Drinks")).toBe(ALL_CATEGORY);
  });
});

describe("per-shop selection", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("stores the shopId with the chosen category", () => {
    saveSelection("2414551-kafe-404", "Rice");
    const raw = window.localStorage.getItem(STORAGE_PREFIX + "2414551-kafe-404");
    expect(parseSelection(raw)).toEqual({
      shopId: "2414551-kafe-404",
      category: "Rice",
    });
  });

  it("loads each shop's own selection", () => {
    saveSelection("2414551-kafe-404", "Rice");
    saveSelection("2413839-my-restaurant", "Bread");
    expect(loadSelection("2414551-kafe-404")).toBe("Rice");
    expect(loadSelection("2413839-my-restaurant")).toBe("Bread");
    expect(loadSelection("2411601-ayam-gepuk-king")).toBe(ALL_CATEGORY);
  });

  it("ignores corrupted or foreign saved data", () => {
    expect(parseSelection("not json")).toBeNull();
    expect(parseSelection(JSON.stringify({ category: "Rice" }))).toBeNull();
    window.localStorage.setItem(
      STORAGE_PREFIX + "2414551-kafe-404",
      JSON.stringify({ shopId: "someone-else", category: "Rice" }),
    );
    expect(loadSelection("2414551-kafe-404")).toBe(ALL_CATEGORY);
  });
});
