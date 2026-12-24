// Feature: Ratings and reviews | Owner: 2411601
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import RatingStars from "../features/ratings-and-reviews/RatingStars";
import { setDoc, doc, getDoc } from "firebase/firestore";

// 1. Mock Firebase Firestore (includes the exports firebase.js needs)
vi.mock("firebase/firestore", () => ({
  getFirestore: vi.fn(() => "mock-db"),
  initializeFirestore: vi.fn(() => "mock-db"),
  doc: vi.fn(() => "mock-doc-ref"),
  setDoc: vi.fn(() => Promise.resolve()),
  getDoc: vi.fn(() => Promise.resolve({ exists: () => false })),
  serverTimestamp: vi.fn(() => "mock-timestamp"),
}));

// 2. Mock your local firebase config (correct relative path)
vi.mock("../firebase", () => ({
  db: "mock-db",
}));

// 3. Mock firebase/app and firebase/auth (imported by firebase.js)
vi.mock("firebase/app", () => ({ initializeApp: vi.fn(() => "mock-app") }));
vi.mock("firebase/auth", () => ({ getAuth: vi.fn(() => "mock-auth") }));

describe("RatingStars Component", () => {
  const mockUser = { uid: "123", displayName: "Test Student" };
  const defaultProps = {
    user: mockUser,
    shopId: "shop-1",
    orderId: "order-1",
    orderStatus: "Collected",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the rating form when status is Collected and user exists", async () => {
    render(<RatingStars {...defaultProps} />);
    // findByText waits for the getDoc useEffect to finish (checking -> false)
    expect(await screen.findByText("Rate this shop")).toBeInTheDocument();
    expect(screen.getByText("Submit Review")).toBeInTheDocument();
  });

  it("does NOT render the form if the user is not logged in", async () => {
    render(<RatingStars {...defaultProps} user={null} />);
    // wait for checking to resolve, THEN assert the gate hid the form
    await waitFor(() =>
      expect(screen.queryByText("Rate this shop")).not.toBeInTheDocument(),
    );
  });

  it("does NOT render the form if the order is not Collected", async () => {
    render(<RatingStars {...defaultProps} orderStatus="Received" />);
    await waitFor(() =>
      expect(screen.queryByText("Rate this shop")).not.toBeInTheDocument(),
    );
  });

  it("calls setDoc with the correct data when submitted", async () => {
    render(<RatingStars {...defaultProps} />);
    // wait for the form to actually mount before interacting
    await screen.findByText("Rate this shop");

    // Simulate clicking the 4th star
    const stars = screen.getAllByText("★");
    fireEvent.click(stars[3]);

    // Simulate typing a comment
    const textarea = screen.getByPlaceholderText("How was your experience?");
    fireEvent.change(textarea, { target: { value: "Great food!" } });

    // Simulate clicking Submit
    const button = screen.getByText("Submit Review");
    fireEvent.click(button);

    // Verify Firebase was called with the right data
    await waitFor(() => {
      expect(setDoc).toHaveBeenCalledWith(
        "mock-doc-ref",
        expect.objectContaining({
          rating: 4,
          comment: "Great food!",
          userId: "123",
          userName: "Test Student",
          orderId: "order-1",
          shopId: "shop-1",
        }),
      );
    });
  });
});
