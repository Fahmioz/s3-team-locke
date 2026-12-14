// Feature: promos
// Owner: 2410493
// Component tests for PromoBanner rendering active promos and VIP badges.

import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import PromoBanner from "../features/promos/PromoBanner.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useShopPromos } from "../features/promos/usePromos.js";

vi.mock("../hooks/useAuth.js", () => ({ useAuth: vi.fn() }));
vi.mock("../features/promos/usePromos.js", () => ({ useShopPromos: vi.fn() }));

describe("PromoBanner", () => {
  it("renders only active promos and shows VIP badge for granted students", () => {
    useAuth.mockReturnValue({ user: { email: "vip@student.iium.edu.my" } });
    useShopPromos.mockReturnValue({
      promos: [
        {
          id: "p1",
          code: "JAZZ10",
          description: "First 10 persons only",
          discountType: "percent",
          discountValue: 10,
          grantedEmails: ["vip@student.iium.edu.my"],
          active: true,
        },
        {
          id: "p2",
          code: "EXPIRED50",
          description: "Old promo",
          discountType: "percent",
          discountValue: 50,
          grantedEmails: [],
          active: false,
        },
      ],
    });

    render(<PromoBanner shopId="2410493-jazz-coffee" />);

    expect(screen.getByText("JAZZ10")).toBeInTheDocument();
    expect(screen.getByText("First 10 persons only")).toBeInTheDocument();
    expect(screen.getByText(/VIP Unlocked/i)).toBeInTheDocument();
    expect(screen.queryByText("EXPIRED50")).not.toBeInTheDocument();
  });

  it("renders nothing when no active promos exist", () => {
    useAuth.mockReturnValue({ user: null });
    useShopPromos.mockReturnValue({ promos: [] });

    const { container } = render(<PromoBanner shopId="2410493-jazz-coffee" />);
    expect(container.firstChild).toBeNull();
  });
});