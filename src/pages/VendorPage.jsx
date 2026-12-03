import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useAuth } from '../hooks/useAuth.js'
import CategoryFilter from '../features/category-filter/CategoryFilter.jsx'
import { useCategoryFilter } from '../features/category-filter/useCategoryFilter.js'
import VendorAvailabilityPanel from '../features/availability/VendorAvailabilityPanel.jsx'

function VendorPage() {
  const { id } = useParams()
  const { user, loading: authLoading } = useAuth()
  const { category, selectCategory } = useCategoryFilter(user, authLoading)
  const { vendor, menu, categories, loading, error } = useVendor(id, category)

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">
          There is no vendor called "{id}".{' '}
          <Link to="/">Back to vendors</Link>
        </p>
      </section>
    )
  }

  const isVendorOwner = Boolean(
    user && (
      (vendor.ownerUid && vendor.ownerUid === user.uid) ||
      (vendor.ownerEmail && vendor.ownerEmail.toLowerCase() === user.email?.toLowerCase())
    )
  )

  const items = menu.map((item) => ({
    ...item,
    vendorId: id,
    vendorName: vendor.name,
    available: vendor.isOpen && item.available !== false,
  }))

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <VendorAvailabilityPanel
        vendor={vendor}
        menu={menu}
        canManage={isVendorOwner}
      />
      <CategoryFilter
        categories={categories}
        selectedCategory={category}
        onSelectCategory={selectCategory}
      />
      <MenuList items={items} />
    </section>
  )
}

export default VendorPage