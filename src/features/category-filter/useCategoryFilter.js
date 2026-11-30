// Feature: Filter by category | Owner: 2414551
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

export function useCategoryFilter(user, authLoading) {
  const [params, setParams] = useSearchParams()
  const [category, setCategory] = useState(() => params.get('cat') ?? '')

  useEffect(() => {
    async function loadPreferredCategory() {
      await Promise.resolve()
      if (authLoading) return

      const urlCategory = params.get('cat') ?? ''
      if (urlCategory || !user) {
        setCategory(urlCategory)
        return
      }

      const savedCategory = localStorage.getItem(`ce-category-${user.uid}`) ?? ''
      setCategory(savedCategory)
      if (savedCategory) setParams({ cat: savedCategory }, { replace: true })
    }

    loadPreferredCategory()
  }, [authLoading, params, setParams, user])

  function selectCategory(nextCategory) {
    setCategory(nextCategory)
    setParams({ cat: nextCategory })
    if (user) {
      localStorage.setItem(`ce-category-${user.uid}`, nextCategory)
    }
  }

  return { category, selectCategory }
}
