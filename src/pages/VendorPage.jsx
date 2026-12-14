import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { useVendor } from "../hooks/useVendor.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import CategoryFilter from "../features/category-filter/CategoryFilter.jsx";
import { useCategoryFilter } from "../features/category-filter/useCategoryFilter.js";
import { PromoBanner } from "../features/promos/index.js";

function VendorPage() {
  const { id } = useParams();
  const { vendor, menu, loading, error } = useVendor(id);
  const { categories, activeCategory, filteredItems, selectCategory } =
    useCategoryFilter(id, menu);

  const items = useMemo(
    () =>
      filteredItems.map((item) => ({
        ...item,
        vendorId: id,
        vendorName: vendor?.name,
        vendorOwnerUid: vendor?.ownerUid ?? null,
      })),
    [filteredItems, id, vendor],
  );

  if (loading) return <Loading />;
  if (error)
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    );

  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">
          There is no vendor called "{id}". <Link to="/">Back to vendors</Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>
      <PromoBanner shopId={vendor.id} />
      <CategoryFilter
        shopId={vendor.id}
        categories={categories}
        activeCategory={activeCategory}
        onSelect={selectCategory}
      />
      <MenuList items={items} shopId={vendor.id} />
    </section>
  );
}

export default VendorPage;