// Personal feature (digit 1): Filter by category.
// Pure function: same input, same output, no React, no Firebase.
export function filterByCategory(items, category) {
  if (!category || category === 'All') return [...items]
  return items.filter((item) => item.category === category)
}
