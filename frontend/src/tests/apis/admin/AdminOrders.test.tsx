import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import AdminOrders from "../../../components/admin/adminDashboard/AdminOrders";

type TestOrder = {
  id: string;
  status: "pending" | "shipped" | "delivered" | "cancelled";
  paid: boolean;
  total_quantity: number;
  total_price: number;
  payment_method: string;
  address: string;
  address_details: null;
  created_at: string;
  customer: {
    id: string;
    email: string;
    name: string;
    profile: {
      id: string;
      first_name: string;
      last_name: string;
      phone_number: string;
      national_id: string;
    };
  };
  items: {
    id: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    sparepart: {
      id: string;
      brand: string;
      category: string;
      vehicle_type: string;
      image: string;
      is_available: boolean;
    } | null;
  }[];
};

const { mockAuthFetch, mockGetAccessToken } = vi.hoisted(() => ({
  mockAuthFetch: vi.fn(),
  mockGetAccessToken: vi.fn(),
}));

vi.mock("../../../contexts/AuthContext", () => ({
  useAuth: () => ({
    authFetch: mockAuthFetch,
    getAccessToken: mockGetAccessToken,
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
        "common.somethingWentWrong": "Something went wrong",
        "common.retry": "Retry",
        "common.cancel": "Cancel",
        "common.notAvailable": "Not available",
        "adminOrders.loadError": "Unable to load orders",
        "adminOrders.fetchFailed": "Failed to fetch orders",
        "adminOrders.noOrdersYet": "No orders yet",
        "adminOrders.noCustomerOrders": "Customer orders will appear here",
        "adminOrders.searchOrders": "Search orders",
        "adminOrders.searchPlaceholder": "Search by order ID",
        "adminOrders.clearSearch": "Clear search",
        "adminOrders.noMatchingOrders": "No matching orders",
        "adminOrders.noOrdersMatchSearch": "No orders match your search",
        "adminOrders.customer": "Customer",
        "adminOrders.email": "Email",
        "adminOrders.phone": "Phone",
        "adminOrders.nationalId": "National ID",
        "adminOrders.totalItems": "Total items",
        "adminOrders.totalCost": "Total cost",
        "adminOrders.paymentMethod": "Payment method",
        "adminOrders.shippingAddress": "Shipping address",
        "adminOrders.createdAt": "Created at",
        "adminOrders.markShipped": "Mark as Shipped",
        "adminOrders.markDelivered": "Mark as Delivered",
        "adminOrders.confirmShipped": "Confirm Shipment",
        "adminOrders.confirmDelivered": "Confirm Delivery",
        "adminOrders.confirmStatusMessage": "Confirm changing order status",
        "adminOrders.statusUpdated": "Order status updated",
        "adminOrders.updateFailed": "Failed to update order",
        "adminOrders.orderNumber": "Order",
        "adminOrders.outOfStock": "Out of stock",
        "adminOrders.sparePart": "Spare part",
        "adminOrders.sparePartUnavailable": "Spare part unavailable",
        "adminOrders.quantity": "Quantity",
        "adminOrders.unitPrice": "Unit price",
        "adminOrders.subtotal": "Subtotal",
        "adminOrders.forVehicle": "for",
        "adminOrders.paymentMethods.card": "Card",
        "adminOrders.paymentMethods.mpesa": "M-PESA",
        "adminOrders.paymentMethods.airtel": "Airtel Money",
        "adminOrders.paymentMethods.paypal": "PayPal",
        "adminOrders.status.pending": "Pending",
        "adminOrders.status.shipped": "Shipped",
        "adminOrders.status.delivered": "Delivered",
        "adminOrders.status.cancelled": "Cancelled",
        "adminOrders.emptyStatus.pending": "No pending orders",
        "adminOrders.emptyStatus.shipped": "No shipped orders",
        "adminOrders.emptyStatus.delivered": "No delivered orders",
        "adminOrders.emptyStatus.cancelled": "No cancelled orders",
        "productCategories.tyres": "Tyre",
        "productCategories.rims": "Rim",
        "productCategories.batteries": "Battery",
        "productCategories.filters": "Filter",
        "productCategories.oilFilters": "Oil filter",
        "productCategories.sedan": "Sedan",
        "productCategories.suv": "SUV",
        "productCategories.truck": "Truck",
        "productCategories.bus": "Bus",
      };

      if (key === "adminOrders.matchingOrders") {
        return `${options?.count} matching orders`;
      }

      if (key === "adminOrders.noStatusOrders") {
        return `No ${options?.status} orders`;
      }

      if (key === "adminOrders.confirmStatusMessage") {
        return `Are you sure you want to mark order ${options?.orderId} as ${options?.status}?`;
      }

      if (key === "adminOrders.statusUpdated") {
        return `Order ${options?.orderId} updated to ${options?.status}`;
      }

      if (key === "adminOrders.orderNumber") {
        return `Order ${options?.orderId}`;
      }

      if (key === "adminOrders.forVehicle") {
        return `for ${options?.vehicle}`;
      }

      return translations[key] ?? key;
    },
    i18n: {
      language: "en",
      resolvedLanguage: "en",
    },
  }),
}));

const mockOrder: TestOrder = {
  id: "order-123",
  status: "pending",
  paid: true,
  total_quantity: 2,
  total_price: 40000,
  payment_method: "mpesa",
  address: "Nairobi, Kenya",
  address_details: null,
  created_at: "2026-08-01T10:00:00Z",
  customer: {
    id: "customer-1",
    email: "john@test.com",
    name: "John Doe",
    profile: {
      id: "profile-1",
      first_name: "John",
      last_name: "Doe",
      phone_number: "0712345678",
      national_id: "12345678",
    },
  },
  items: [
    {
      id: "item-1",
      quantity: 2,
      unit_price: 20000,
      subtotal: 40000,
      sparepart: {
        id: "sparepart-1",
        brand: "Michelin",
        category: "tyre",
        vehicle_type: "sedan",
        image: "/test.jpg",
        is_available: true,
      },
    },
  ],
};

const renderOrders = () =>
  render(
    <MemoryRouter initialEntries={["/admin/orders"]}>
      <AdminOrders />
    </MemoryRouter>
  );

const ordersResponse = (orders: TestOrder[] = [mockOrder]) => ({
  ok: true,
  json: async () => ({ orders }),
});

describe("AdminOrders", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockAuthFetch.mockReset();
    mockGetAccessToken.mockReset();

    mockAuthFetch.mockResolvedValue(ordersResponse());
    mockGetAccessToken.mockResolvedValue(null);

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => null);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {});
    vi.spyOn(window, "dispatchEvent");
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    vi.stubGlobal(
      "WebSocket",
      class MockWebSocket {
        onopen: (() => void) | null = null;
        onmessage: ((event: MessageEvent) => void) | null = null;
        onclose: ((event: CloseEvent) => void) | null = null;
        onerror: (() => void) | null = null;

        close = vi.fn();
      }
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("fetches orders from the admin orders endpoint", async () => {
    renderOrders();

    await waitFor(() => {
      expect(mockAuthFetch).toHaveBeenCalledWith(
        "http://localhost:5000/admin/orders/"
      );
    });
  });

  it("renders the empty orders message", async () => {
    mockAuthFetch.mockResolvedValue(ordersResponse([]));

    renderOrders();

    expect(await screen.findByText("No orders yet")).toBeInTheDocument();

    expect(
      screen.getByText("Customer orders will appear here")
    ).toBeInTheDocument();
  });

  it("renders an error state when fetching orders fails", async () => {
    mockAuthFetch.mockRejectedValue(
      new Error("Failed to fetch orders")
    );

    renderOrders();

    expect(
      await screen.findByText("Something went wrong")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Unable to load orders")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Retry/i })
    ).toBeInTheDocument();
  });
});
