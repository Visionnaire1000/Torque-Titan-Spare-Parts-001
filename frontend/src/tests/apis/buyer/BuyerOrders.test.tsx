import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import BuyerOrders from "../../../components/buyer/buyerDashboard/BuyerOrders";
import { useAuth } from "../../../contexts/AuthContext";

vi.mock("../../../contexts/AuthContext", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../../../config", () => ({
  default: {
    API_BASE_URL: "http://localhost:5000",
  },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, any>) => {
      const translations: Record<string, string> = {
        "buyerOrders.empty.title": "No orders yet",
        "buyerOrders.empty.description": "You have not placed any orders yet.",
        "buyerOrders.empty.browseProducts": "Browse Products",
        "buyerOrders.errors.title": "Something went wrong",
        "buyerOrders.errors.loadDescription": "Unable to load orders.",
        "buyerOrders.errors.fetchFailed": "Failed to fetch orders",
        "buyerOrders.errors.cancelFailed": "Failed to cancel order",
        "common.retry": "Retry",
        "common.notAvailable": "N/A",
        "common.no": "No",
        "buyerOrders.statuses.pending": "Pending",
        "buyerOrders.statuses.shipped": "Shipped",
        "buyerOrders.statuses.delivered": "Delivered",
        "buyerOrders.statuses.cancelled": "Cancelled",
        "buyerOrders.fields.totalItems": "Total Items:",
        "buyerOrders.fields.totalCost": "Total Cost:",
        "buyerOrders.fields.paymentMethod": "Payment Method:",
        "buyerOrders.fields.shippingAddress": "Shipping Address:",
        "buyerOrders.fields.createdAt": "Created At:",
        "buyerOrders.fields.quantity": "Quantity:",
        "buyerOrders.fields.unitPrice": "Unit Price:",
        "buyerOrders.fields.subtotal": "Subtotal:",
        "buyerOrders.sparePartFor": "for",
        "buyerOrders.cancel.button": "Cancel Order",
        "buyerOrders.cancel.expired": "Cancellation expired",
        "buyerOrders.cancel.confirmTitle": "Cancel Order?",
        "buyerOrders.cancel.confirmDescription": "Are you sure you want to cancel this order?",
        "buyerOrders.cancel.confirmButton": "Yes, Cancel",
        "buyerOrders.cancel.success": "Order cancelled successfully",
        "buyerOrders.paymentMethods.card": "Card",
        "buyerOrders.paymentMethods.airtel": "Airtel Money",
      };

      if (key === "buyerOrders.orderNumber") {
        return `Order #${options?.id ?? ""}`;
      }

      if (key === "buyerOrders.empty.noStatusOrders") {
        return `No ${options?.status ?? ""} orders`;
      }

      return translations[key] ?? options?.defaultValue ?? key;
    },
    i18n: {
      language: "en",
    },
  }),
}));

const mockAuthFetch = vi.fn();
const mockGetAccessToken = vi.fn();

const mockedUseAuth = vi.mocked(useAuth);

const pendingOrders = [
  {
    id: "1",
    status: "pending",
    paid: true,
    total_quantity: 2,
    total_price: 2500,
    payment_method: "mpesa",
    address: "Nairobi",
    created_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    items: [
      {
        id: "11",
        quantity: 2,
        unit_price: 1250,
        subtotal: 2500,
        sparepart: {
          id: "101",
          brand: "Toyota",
          category: "Brake Pad",
          vehicle_type: "SUV",
          image: "/toyota.jpg",
          is_available: true,
        },
      },
    ],
  },
];

function renderComponent() {
  return render(
    <MemoryRouter>
      <BuyerOrders />
    </MemoryRouter>
  );
}

function getStatusTab(label: string) {
  return screen.getAllByText(label)[0];
}

beforeEach(() => {
  vi.clearAllMocks();

  mockedUseAuth.mockReturnValue({
    authFetch: mockAuthFetch,
    getAccessToken: mockGetAccessToken,
  } as any);

  mockGetAccessToken.mockResolvedValue(null);

  Storage.prototype.getItem = vi.fn(() => null);
  Storage.prototype.setItem = vi.fn();
  Storage.prototype.removeItem = vi.fn();

  window.scrollTo = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BuyerOrders", () => {
  it("renders empty state when there are no orders", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    renderComponent();

    expect(
      await screen.findByText("No orders yet")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: "Browse Products",
      })
    ).toBeInTheDocument();
  });

  it("renders fetched pending order", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => pendingOrders,
    });

    renderComponent();

    expect(
      await screen.findByText("Order #1")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Total Items:")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Shipping Address:")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Nairobi")
    ).toBeInTheDocument();
  });

  it("renders error state when fetch fails", async () => {
    mockAuthFetch.mockRejectedValue(
      new Error("Failed to fetch orders")
    );

    renderComponent();

    expect(
      await screen.findByText("Something went wrong")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Retry",
      })
    ).toBeInTheDocument();
  });

  it("retries fetching orders", async () => {
    mockAuthFetch
      .mockRejectedValueOnce(
        new Error("Failed to fetch orders")
      )
      .mockResolvedValueOnce({
        ok: true,
        json: async () => pendingOrders,
      });

    renderComponent();

    const retryButton = await screen.findByRole("button", {
      name: "Retry",
    });

    fireEvent.click(retryButton);

    expect(
      await screen.findByText("Order #1")
    ).toBeInTheDocument();

    expect(mockAuthFetch).toHaveBeenCalledTimes(2);
  });

  it("renders all order status tabs", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => pendingOrders,
    });

    renderComponent();

    await screen.findByText("Order #1");

    expect(getStatusTab("Pending")).toBeInTheDocument();
    expect(getStatusTab("Shipped")).toBeInTheDocument();
    expect(getStatusTab("Delivered")).toBeInTheDocument();
    expect(getStatusTab("Cancelled")).toBeInTheDocument();
  });

  it("switches between order status tabs", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => pendingOrders,
    });

    renderComponent();

    await screen.findByText("Order #1");

    fireEvent.click(getStatusTab("Shipped"));

    expect(
      await screen.findByText(/No shipped orders/i)
    ).toBeInTheDocument();

    fireEvent.click(getStatusTab("Delivered"));

    expect(
      await screen.findByText(/No delivered orders/i)
    ).toBeInTheDocument();
  });

  it("expands an order to display its sparepart details", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => pendingOrders,
    });

    renderComponent();

    await screen.findByText("Order #1");

    fireEvent.click(screen.getByText("Order #1"));

    expect(
      screen.getByText(/Toyota Brake Pad/)
    ).toBeInTheDocument();

    expect(
      screen.getByText("Quantity:")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Unit Price:")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Subtotal:")
    ).toBeInTheDocument();
  });

  it("displays the M-PESA payment method", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => pendingOrders,
    });

    renderComponent();

    await screen.findByText("Order #1");

    expect(
      screen.getByText("M-PESA")
    ).toBeInTheDocument();
  });

  it("opens the cancellation confirmation dialog", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => pendingOrders,
    });

    renderComponent();

    await screen.findByText("Order #1");

    fireEvent.click(
      screen.getByRole("button", { name: "Cancel Order" })
    );

    expect(
      screen.getByRole("dialog")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Cancel Order?")
    ).toBeInTheDocument();
  });

  it("closes the cancellation dialog when No is clicked", async () => {
    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => pendingOrders,
    });

    renderComponent();

    await screen.findByText("Order #1");

    fireEvent.click(
      screen.getByRole("button", { name: "Cancel Order" })
    );

    fireEvent.click(
      screen.getByRole("button", { name: "No" })
    );

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();
  });

  it("shows the out of stock banner for unavailable spareparts", async () => {
    const unavailableOrders = [
      {
        ...pendingOrders[0],
        items: [
          {
            ...pendingOrders[0].items[0],
            sparepart: {
              ...pendingOrders[0].items[0].sparepart,
              is_available: false,
            },
          },
        ],
      },
    ];

    mockAuthFetch.mockResolvedValue({
      ok: true,
      json: async () => unavailableOrders,
    });

    renderComponent();

    await screen.findByText("Order #1");

    fireEvent.click(screen.getByText("Order #1"));

    expect(
      screen.getByText("Out of stock")
    ).toBeInTheDocument();
  });
});
