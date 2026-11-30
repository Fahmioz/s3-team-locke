// Feature: Filter by category | Owner: 2414551
import './category-filter.css'

function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div className="category-filters">
      {['All', ...categories].map((category) => {
        const value = category === 'All' ? '' : category

        return (
          <button
            key={category}
            type="button"
            className={`category-filter${selectedCategory === value ? ' active' : ''}`}
            onClick={() => onSelectCategory(value)}
          >
            {category}
          </button>
        )
      })}
    </div>
  )
}

export default CategoryFilter
