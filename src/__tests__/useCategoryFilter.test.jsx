// Feature: Category filter
// Owner: 2414551 (Setup Lead)
// Tests for the per-shop selection hook used by the vendor page.
import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router";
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

// Week 9 digit-1 step: the hook reads ?cat= from the URL (manifest shortcut),
// so tests need a Router. Default entry has no ?cat= (existing behaviour).
function wrapperFor(entry) {
  return function Wrapper({ children }) {
    return <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>;
  };
}
const noCat = wrapperFor("/vendor/2414551-kafe-404");
const riceCat = wrapperFor("/vendor/2414551-kafe-404?cat=Rice");

describe("useCategoryFilter", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("builds the category list and shows every item by default", () => {
    const { result } = renderHook(
      () => useCategoryFilter("2414551-kafe-404", menu),
      { wrapper: noCat },
    );

    expect(result.current.categories).toEqual(["Noodles", "Rice"]);
    expect(result.current.activeCategory).toBe(ALL_CATEGORY);
    expect(ids(result.current.filteredItems)).toEqual(["1", "2", "3", "4"]);
  });

  it("filters the menu and saves the selection for that shop", () => {
    const { result } = renderHook(
      () => useCategoryFilter("2414551-kafe-404", menu),
      { wrapper: noCat },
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
      { initialProps: { shopId: "2414551-kafe-404" }, wrapper: noCat },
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

    const { result } = renderHook(
      () => useCategoryFilter("2414551-kafe-404", menu),
      { wrapper: noCat },
    );

    expect(result.current.activeCategory).toBe(ALL_CATEGORY);
    expect(result.current.filteredItems).toHaveLength(menu.length);
  });

  it("surfaces the B2 saved-copy flag only when the menu came from cache", () => {
    const online = renderHook(
      () => useCategoryFilter("2414551-kafe-404", menu, false),
      { wrapper: noCat },
    );
    expect(online.result.current.showSavedCopyNote).toBe(false);

    const offline = renderHook(
      () => useCategoryFilter("2414551-kafe-404", menu, true),
      { wrapper: noCat },
    );
    expect(offline.result.current.showSavedCopyNote).toBe(true);
  });

  it("reads ?cat= from the URL (Week 9 manifest shortcut) and it wins over the saved selection", () => {
    saveSelection("2414551-kafe-404", "Noodles");

    const { result } = renderHook(
      () => useCategoryFilter("2414551-kafe-404", menu),
      { wrapper: riceCat },
    );

    expect(result.current.activeCategory).toBe("Rice");
    expect(ids(result.current.filteredItems)).toEqual(["1", "3"]);
  });
});
