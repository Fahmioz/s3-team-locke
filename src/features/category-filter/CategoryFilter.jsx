// Feature: Category filter
// Owner: 2414551 (Setup Lead)
// One pill per category. The shopId stays on the element so the same component
// works for every shop.
import { ALL_CATEGORY } from "./categoryFilter.js";

function CategoryFilter({ shopId, categories, activeCategory, onSelect }) {
  return (
    <div
      className="category-filters"
      role="group"
      aria-label="Filter menu by category"
      data-shop-id={shopId}
    >
      {[ALL_CATEGORY, ...categories].map((category) => {
        const active = category === activeCategory;
        return (
          <button
            key={category}
            type="button"
            className={`category-filter${active ? " active" : ""}`}
            aria-pressed={active}
            onClick={() => onSelect(category)}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilter;
