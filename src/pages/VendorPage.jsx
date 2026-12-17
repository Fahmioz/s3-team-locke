import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { useVendor } from "../hooks/useVendor.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import CategoryFilter from "../features/category-filter/CategoryFilter.jsx";
import { useCategoryFilter } from "../features/category-filter/useCategoryFilter.js";
import { PromoBanner } from "../features/promos/index.js";
// Feature: Ratings and reviews | Owner: 2411601
import { useReviews } from "../features/ratings-and-reviews/useReviews";

function VendorPage() {
  const { id } = useParams();
  const { vendor, menu, loading, error } = useVendor(id);
  const { categories, activeCategory, filteredItems, selectCategory } =
    useCategoryFilter(id, menu);

  // Feature: Ratings and reviews | Owner: 2411601
  const { reviews, loading: reviewsLoading } = useReviews(id);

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

  // Feature: Ratings and reviews | Owner: 2411601
  const avgRating =
    reviews.length > 0
      ? Math.round(
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length,
        )
      : 0;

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

      {/* Feature: Ratings and reviews | Owner: 2411601 */}
      <section style={{ marginTop: 32 }}>
        <h3 className="section-title">Reviews</h3>
        {reviewsLoading ? (
          <p className="muted">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="muted">No reviews yet. Be the first to rate!</p>
        ) : (
          <div>
            <div style={{ marginBottom: 16 }}>
              <span style={{ color: "#f5c518", fontSize: 20 }}>
                {"★".repeat(avgRating)}
                {"☆".repeat(5 - avgRating)}
              </span>
              <span className="muted" style={{ marginLeft: 8 }}>
                ({reviews.length} review{reviews.length > 1 ? "s" : ""})
              </span>
            </div>
            <ul style={{ listStyle: "none", padding: 0 }}>
              {reviews.map((review) => (
                <li
                  key={review.id}
                  style={{
                    borderBottom: "1px solid #eee",
                    paddingBottom: 12,
                    marginBottom: 12,
                  }}
                >
                  {/* Header: stars on the left, reviewer name on the right */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    <div style={{ color: "#f5c518", fontSize: 18 }}>
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        color: "#666",
                        fontWeight: "bold",
                      }}
                    >
                      {review.userName || "Anonymous"}
                    </span>
                  </div>

                  {/* Comment */}
                  {review.comment && (
                    <p style={{ margin: "4px 0", fontStyle: "italic" }}>
                      {review.comment}
                    </p>
                  )}

                  {/* Date */}
                  <p className="muted" style={{ fontSize: 10, margin: 0 }}>
                    {review.timestamp?.toDate?.().toLocaleDateString("en-MY") ||
                      "recently"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </section>
  );
}

export default VendorPage;
