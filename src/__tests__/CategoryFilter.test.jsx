// Feature: Category filter
// Owner: 2414551 (Setup Lead)
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CategoryFilter from "../features/category-filter/CategoryFilter.jsx";

function renderFilter(overrides = {}) {
  const props = {
    shopId: "2414551-kafe-404",
    categories: ["Drinks", "Rice"],
    activeCategory: "Rice",
    onSelect: vi.fn(),
    ...overrides,
  };
  render(<CategoryFilter {...props} />);
  return props;
}

describe("CategoryFilter", () => {
  it("renders All plus each category and marks the active one", () => {
    renderFilter();
    const group = screen.getByRole("group", {
      name: /filter menu by category/i,
    });
    expect(group).toHaveAttribute("data-shop-id", "2414551-kafe-404");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: "Rice" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("reports the chosen category to the page", async () => {
    const user = userEvent.setup();
    const props = renderFilter();
    await user.click(screen.getByRole("button", { name: "Drinks" }));
    expect(props.onSelect).toHaveBeenCalledWith("Drinks");
  });

  it("works for a groupmate's shop id", () => {
    renderFilter({ shopId: "2413839-my-restaurant" });
    expect(
      screen.getByRole("group", { name: /filter menu by category/i }),
    ).toHaveAttribute("data-shop-id", "2413839-my-restaurant");
  });
});
