// Feature: Category filter
// Owner: 2414551 (Setup Lead)
// One pill per category. The shopId stays on the element so the same component
// works for every shop.
import { ALL_CATEGORY } from "./categoryFilter.js";

function CategoryFilter({
  shopId,
  categories,
  activeCategory,
  onSelect,
  showSavedCopyNote = false,
}) {
  return (
    <div
      className="category-filters"
      role="group"
      aria-label="Filter menu by category"
      data-shop-id={shopId}
    >
      {/* GP PWA Guide B2.1 (Owner 2414551): saved-copy note lives with the feature */}
      {showSavedCopyNote && (
        <p className="cache-note">Saved copy from your last visit.</p>
      )}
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
