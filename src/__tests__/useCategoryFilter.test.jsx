// Feature: Category filter
// Owner: 2414551 (Setup Lead)
// Tests for the per-shop selection hook used by the vendor page.
import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useCategoryFilter } from "../features/category-filter/useCategoryFilter.js";
import {
  ALL_CATEGORY,
  STORAGE_PREFIX,
  saveSelection,
} from "../features/category-filter/categoryFilter.js";

const menu = [
  { id: "1", name: "Nasi Lemak", category: "Rice" },
  { id: "2", name: "Mee Goreng", category: "Noodles" },
  { id: "3", name: "Nasi Ayam", category: "Rice" },
  { id: "4", name: "Teh Tarik" },
];

const ids = (items) => items.map((item) => item.id);

describe("useCategoryFilter", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("builds the category list and shows every item by default", () => {
    const { result } = renderHook(() =>
      useCategoryFilter("2414551-kafe-404", menu),
    );

    expect(result.current.categories).toEqual(["Noodles", "Rice"]);
    expect(result.current.activeCategory).toBe(ALL_CATEGORY);
    expect(ids(result.current.filteredItems)).toEqual(["1", "2", "3", "4"]);
  });

  it("filters the menu and saves the selection for that shop", () => {
    const { result } = renderHook(() =>
      useCategoryFilter("2414551-kafe-404", menu),
    );

    act(() => result.current.selectCategory("Rice"));

    expect(result.current.activeCategory).toBe("Rice");
    expect(ids(result.current.filteredItems)).toEqual(["1", "3"]);
    expect(
      JSON.parse(
        window.localStorage.getItem(STORAGE_PREFIX + "2414551-kafe-404"),
      ),
    ).toEqual({ shopId: "2414551-kafe-404", category: "Rice" });
  });

  it("keeps a separate selection for each shop", () => {
    const { result, rerender } = renderHook(
      ({ shopId }) => useCategoryFilter(shopId, menu),
      { initialProps: { shopId: "2414551-kafe-404" } },
    );

    act(() => result.current.selectCategory("Rice"));

    rerender({ shopId: "2413839-my-restaurant" });
    expect(result.current.activeCategory).toBe(ALL_CATEGORY);

    act(() => result.current.selectCategory("Noodles"));
    rerender({ shopId: "2414551-kafe-404" });

    expect(result.current.activeCategory).toBe("Rice");
    expect(ids(result.current.filteredItems)).toEqual(["1", "3"]);
  });

  it("falls back to All when the saved category no longer exists", () => {
    saveSelection("2414551-kafe-404", "Dessert");

    const { result } = renderHook(() =>
      useCategoryFilter("2414551-kafe-404", menu),
    );

    expect(result.current.activeCategory).toBe(ALL_CATEGORY);
    expect(result.current.filteredItems).toHaveLength(menu.length);
  });
});
