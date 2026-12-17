import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import AdminReviews from "../../../components/admin/adminDashboard/AdminReviews";

const { mockAuthFetch } = vi.hoisted(() => ({
  mockAuthFetch: vi.fn(),
}));

vi.mock("../../../contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "1", email: "admin@test.com", role: "admin" },
    authFetch: mockAuthFetch,
  }),
}));

vi.mock("../../../config", () => ({
  default: {
    API_BASE_URL: "http://localhost:5000",
  },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        "adminReviews.somethingWentWrong": "Something went wrong",
        "adminReviews.unableToLoadReviews": "Unable to load reviews",
        "adminReviews.retry": "Retry",
        "adminReviews.noReviews": "No reviews yet",
        "adminReviews.totalReviews": "Total Reviews",
        "adminReviews.title": "Customer Reviews",
        "adminReviews.analyticsTitle": "Reviews Analytics",
        "adminReviews.viewReviews": "View Reviews",
        "adminReviews.reviewsAnalytics": "Reviews Analytics",
        "adminReviews.loadingAnalytics": "Loading analytics",
        "adminReviews.noAnalytics": "No analytics available",
        "adminReviews.vehicleTypes": "Vehicle Types",
        "adminReviews.selectVehicleType": "Select vehicle type",
        "adminReviews.ratedCategoriesTitle": "Rated Categories",
        "adminReviews.selectCategory": "Select category",
        "adminReviews.brandComparison": "Brand Comparison",
        "adminReviews.brandComparisonDescription": "Brand comparison",
        "adminReviews.noRatingsForCombination": "No ratings available",
        "adminReviews.goBack": "Go back",
        "adminReviews.fetchReviewsFailed": "Failed to fetch reviews",
        "adminReviews.fetchAnalyticsFailed": "Failed to fetch analytics",
        "adminReviews.ratingLabel": "Rating",
        "adminReviews.profileLabel": "Profile",
        "adminReviews.likes": "Likes",
        "adminReviews.dislikes": "Dislikes",
        "buyerOrders.outOfStock": "Out of stock",
        "common.for": "for",
      };

      if (key === "adminReviews.ratedCategories") {
        return `${options?.count} Rated Categories`;
      }

      if (key === "adminReviews.ratedBrands") {
        return `${options?.count} Rated Brands`;
      }

      if (key === "adminReviews.brandsCount") {
        return `${options?.count} Brands`;
      }

      if (key === "adminReviews.reviewsCount") {
        return `${options?.count} Reviews`;
      }

      if (key === "adminReviews.categoryRatings") {
        return `${options?.category} Ratings`;
      }

      return translations[key] ?? options?.defaultValue ?? key;
    },
  }),
}));

const mockReview = {
  id: "review-1",
  sparepart_id: "sparepart-1",
  sparepart: {
    id: "sparepart-1",
    brand: "Michelin",
    category: "tyre",
    vehicle_type: "sedan",
    image_url: "/test.jpg",
    buying_price: 20000,
    discount_percentage: 0,
    is_available: true,
    is_deleted: false,
  },
  user_display_name: "John Doe",
  user_email: "john@test.com",
  rating: 5,
  comment: "Excellent product",
  total_likes: 3,
  total_dislikes: 0,
  created_at: "2026-08-01T10:00:00",
};

const mockAnalytics = [
  {
    vehicle_type: "sedan",
    category: "tyre",
    brands: [
      {
        brand: "Michelin",
        average_rating: 4.5,
        total_reviews: 10,
      },
      {
        brand: "Bridgestone",
        average_rating: 4.2,
        total_reviews: 8,
      },
    ],
  },
];

const reviewsUrl = "http://localhost:5000/admin/reviews/";
const analyticsUrl = "http://localhost:5000/admin/reviews-analytics/";

const createResponse = (data: unknown, ok = true) => ({
  ok,
  json: async () => data,
});

const defaultAuthFetch = async (url: string) => {
  if (url === analyticsUrl) {
    return createResponse(mockAnalytics);
  }

  return createResponse([mockReview]);
};

const renderReviews = () =>
  render(
    <MemoryRouter>
      <AdminReviews />
    </MemoryRouter>
  );

describe("AdminReviews", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockAuthFetch.mockReset();
    mockAuthFetch.mockImplementation(defaultAuthFetch);

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => null);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {});
    vi.spyOn(window, "dispatchEvent");
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  it("renders fetched reviews", async () => {
    renderReviews();

    expect(await screen.findByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Excellent product")).toBeInTheDocument();
    expect(screen.getByText("Michelin tyre for sedan")).toBeInTheDocument();
    expect(screen.getByText("KES 20,000")).toBeInTheDocument();
    expect(screen.getByText(/Total Reviews:/i)).toBeInTheDocument();
  });

  it("fetches reviews from the admin reviews endpoint", async () => {
    renderReviews();

    await waitFor(() => {
      expect(mockAuthFetch).toHaveBeenCalledWith(reviewsUrl);
    });
  });

  it("renders the empty state when there are no reviews", async () => {
    mockAuthFetch.mockImplementation(async (url: string) => {
      if (url === reviewsUrl) {
        return createResponse([]);
      }

      return createResponse(mockAnalytics);
    });

    renderReviews();

    expect(await screen.findByText("No reviews yet")).toBeInTheDocument();
    expect(screen.getByText(/Total Reviews:/i)).toBeInTheDocument();
  });

  it("renders the error state when fetching reviews fails", async () => {
    mockAuthFetch.mockImplementation(async (url: string) => {
      if (url === reviewsUrl) {
        return createResponse(null, false);
      }

      return createResponse(mockAnalytics);
    });

    renderReviews();

    expect(
      await screen.findByText("Something went wrong")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Retry/i })
    ).toBeInTheDocument();
  });

  it("retries fetching reviews when Retry is clicked", async () => {
    let reviewRequestCount = 0;

    mockAuthFetch.mockImplementation(async (url: string) => {
      if (url === reviewsUrl) {
        reviewRequestCount += 1;

        if (reviewRequestCount === 1) {
          return createResponse(null, false);
        }

        return createResponse([mockReview]);
      }

      return createResponse(mockAnalytics);
    });

    renderReviews();

    fireEvent.click(
      await screen.findByRole("button", { name: /Retry/i })
    );

    expect(await screen.findByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Excellent product")).toBeInTheDocument();

    expect(reviewRequestCount).toBeGreaterThanOrEqual(2);
  });

  it("displays review rating and reaction counts", async () => {
    renderReviews();

    expect(await screen.findByText("(5)")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("displays the out-of-stock state for unavailable spare parts", async () => {
    mockAuthFetch.mockImplementation(async (url: string) => {
      if (url === reviewsUrl) {
        return createResponse([
          {
            ...mockReview,
            sparepart: {
              ...mockReview.sparepart,
              is_available: false,
            },
          },
        ]);
      }

      return createResponse(mockAnalytics);
    });

    renderReviews();

    expect(
      await screen.findAllByText("Out of stock")
    ).toHaveLength(2);

    expect(screen.getByText("John Doe")).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /John Doe/i })
    ).not.toBeInTheDocument();
  });

  it("does not link to deleted spare parts", async () => {
    mockAuthFetch.mockImplementation(async (url: string) => {
      if (url === reviewsUrl) {
        return createResponse([
          {
            ...mockReview,
            sparepart: {
              ...mockReview.sparepart,
              is_deleted: true,
            },
          },
        ]);
      }

      return createResponse(mockAnalytics);
    });

    renderReviews();

    expect(await screen.findByText("John Doe")).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /John Doe/i })
    ).not.toBeInTheDocument();

    expect(
      screen.getAllByText("Out of stock")
    ).toHaveLength(2);
  });

  it("renders an available review as a link to its spare part", async () => {
    renderReviews();

    const reviewLink = await screen.findByRole("link", {
      name: /John Doe/i,
    });

    expect(reviewLink).toHaveAttribute("href", "/items/sparepart-1");
  });

  it("opens analytics and fetches analytics data", async () => {
    renderReviews();

    fireEvent.click(
      await screen.findByRole("button", {
        name: /Reviews Analytics/i,
      })
    );

    expect(
      await screen.findByText("Vehicle Types")
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(mockAuthFetch).toHaveBeenCalledWith(analyticsUrl);
    });
  });

  it("displays vehicle types in analytics", async () => {
    renderReviews();

    fireEvent.click(
      await screen.findByRole("button", {
        name: /Reviews Analytics/i,
      })
    );

    expect(await screen.findByText("Sedan")).toBeInTheDocument();
  });

  it("allows selecting a vehicle type and category in analytics", async () => {
    renderReviews();

    fireEvent.click(
      await screen.findByRole("button", {
        name: /Reviews Analytics/i,
      })
    );

    fireEvent.click(
      await screen.findByRole("button", { name: /Sedan/i })
    );

    expect(
      await screen.findByText("Rated Categories")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Tyre/i })
    );

    expect(
      await screen.findByText("Brand Comparison")
    ).toBeInTheDocument();

    expect(screen.getByText("Michelin")).toBeInTheDocument();
    expect(screen.getByText("Bridgestone")).toBeInTheDocument();
  });

  it("returns to the reviews list from analytics", async () => {
    renderReviews();

    fireEvent.click(
      await screen.findByRole("button", {
        name: /Reviews Analytics/i,
      })
    );

    expect(
      await screen.findByText("Vehicle Types")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /View Reviews/i })
    );

    expect(await screen.findByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Excellent product")).toBeInTheDocument();
  });
});