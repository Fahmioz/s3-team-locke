import { describe, it, expect } from 'vitest'
import { filterByCategory } from '../features.js'

const items = [
  { id: '1', name: 'Nasi Lemak', category: 'Rice' },
  { id: '2', name: 'Mee Goreng', category: 'Noodles' },
  { id: '3', name: 'Nasi Ayam', category: 'Rice' },
]

describe('filterByCategory', () => {
  it('returns only items in the chosen category', () => {
    expect(filterByCategory(items, 'Rice').map((i) => i.id)).toEqual(['1', '3'])
  })

  it('returns everything for All', () => {
    expect(filterByCategory(items, 'All')).toEqual(items)
    expect(filterByCategory(items, '')).toEqual(items)
  })

  it('returns an empty list for an unknown category', () => {
    expect(filterByCategory(items, 'Dessert')).toEqual([])
  })
})
