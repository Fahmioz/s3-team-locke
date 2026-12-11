import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useVendor } from "../hooks/useVendor.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import { filterByCategory } from "../features.js";

function VendorPage() {
  const { id } = useParams();
  const { vendor, menu, loading, error } = useVendor(id);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(
    () => [...new Set(menu.map((item) => item.category).filter(Boolean))].sort(),
    [menu],
  );
  // If the selected category does not exist at this vendor, fall back to All.
  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : "All";

  const items = useMemo(
    () =>
      filterByCategory(menu, activeCategory).map((item) => ({
        ...item,
        vendorId: id,
        vendorName: vendor?.name,
        vendorOwnerUid: vendor?.ownerUid ?? null,
      })),
    [menu, activeCategory, id, vendor],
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
      <div className="category-filters">
        {["All", ...categories].map((category) => (
          <button
            key={category}
            type="button"
            className={`category-filter${activeCategory === category ? " active" : ""}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <MenuList items={items} shopId={vendor.id} />
    </section>
  );
}

export default VendorPage;
