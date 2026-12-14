import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import PromoBanner from "../../features/promos/PromoBanner.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { useShopPromos } from "../../features/promos/usePromos.js";

vi.mock("../../hooks/useAuth.js", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../../features/promos/usePromos.js", () => ({
  useShopPromos: vi.fn(),
}));

describe("PromoBanner", () => {
  it("renders nothing when there are no active promos", () => {
    useAuth.mockReturnValue({ user: { email: "student@campus.edu" } });
    useShopPromos.mockReturnValue({ promos: [], loading: false });

    const { container } = render(<PromoBanner shopId="2410493-jazz-coffee" />);
    expect(container.firstChild).toBeNull();
  });

  it("renders active promo code and discount badge", () => {
    useAuth.mockReturnValue({ user: { email: "student@campus.edu" } });
    useShopPromos.mockReturnValue({
      loading: false,
      promos: [
        {
          id: "p1",
          shopId: "2410493-jazz-coffee",
          code: "JAZZ10",
          discountType: "percent",
          discountValue: 10,
          minSpend: 5,
          maxUses: 50,
          publicUsedCount: 5,
          active: true,
          grantedVouchers: [],
        },
      ],
    });

    render(<PromoBanner shopId="2410493-jazz-coffee" />);
    expect(screen.getByText("JAZZ10")).toBeTruthy();
    expect(screen.getByText(/10% OFF/i)).toBeTruthy();
  });

  it("shows VIP badge when user is granted VIP vouchers", () => {
    useAuth.mockReturnValue({ user: { email: "vip@campus.edu" } });
    useShopPromos.mockReturnValue({
      loading: false,
      promos: [
        {
          id: "p2",
          shopId: "2410493-jazz-coffee",
          code: "VIP20",
          discountType: "fixed",
          discountValue: 5,
          minSpend: 0,
          maxUses: 0,
          publicUsedCount: 0,
          active: true,
          grantedVouchers: [{ email: "vip@campus.edu", uses: 2 }],
        },
      ],
    });

    render(<PromoBanner shopId="2410493-jazz-coffee" />);
    expect(screen.getByText("VIP20")).toBeTruthy();
    expect(screen.getByText(/VIP/i)).toBeTruthy();
  });
});