import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToVendorMenu } from '../services/vendors.js'

export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined)
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)
  // Guide B2.1: true when the menu snapshot came from the Firestore cache.
  const [menuFromCache, setMenuFromCache] = useState(false)

  useEffect(() => {
    async function reset() {
      await Promise.resolve()
      setVendor(undefined)
      setMenu([])
      setError(null)
    }
    reset()

    const handleError = (err) => setError(err.message)
    const stopVendor = subscribeToVendor(vendorId, setVendor, handleError)
    const stopMenu = subscribeToVendorMenu(
      vendorId,
      ({ items, fromCache }) => {
        setMenu(items)
        setMenuFromCache(fromCache)
      },
      handleError,
    )

    return () => {
      stopVendor()
      stopMenu()
    }
  }, [vendorId])

  return {
    vendor,
    menu,
    menuFromCache,
    loading: vendor === undefined && !error,
    error,
  }
}
