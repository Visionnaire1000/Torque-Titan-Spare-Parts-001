import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import Cart from "../../../components/buyer/Cart";

/* Router */
const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");

  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

/* Toast */
vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    dismiss: vi.fn(),
    info: vi.fn(),
  },
}));

/* Cart Context */
interface MockCartItem {
  id: string;
  sparepart_id?: string;
  brand: string;
  category: string;
  vehicle_type: string;
  buying_price: number;
  image: string;
  quantity: number;
  is_available: boolean;
}

const removeItemMock = vi.fn();
const updateQuantityMock = vi.fn();
const clearCartMock = vi.fn();

let cartState = {
  items: [] as MockCartItem[],
  removeItem: removeItemMock,
  updateQuantity: updateQuantityMock,
  clearCart: clearCartMock,
  total: 0,
  loading: false,
};

vi.mock("../../../contexts/CartContext", () => ({
  useCart: () => cartState,
}));

/* Auth Context */
let authState = {
  isAuthenticated: false,
};

vi.mock("../../../contexts/AuthContext", () => ({
  useAuth: () => authState,
}));

/* Translation */
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, any>) => {
      const translations: Record<string, string> = {
        "cart.title": "Shopping Cart",
        "cart.empty": "Your cart is empty",
        "cart.item": "Item",
        "cart.price": "Price",
        "cart.quantity": "Quantity",
        "cart.subtotal": "Subtotal",
        "cart.actions": "Actions",
        "cart.total": "Total",
        "cart.clearCart": "Clear Cart",
        "cart.proceedToCheckout": "Proceed to Checkout",
        "cart.checkoutLoginRequired": "Please login to proceed with checkout",
        "cart.removeUnavailableBeforeCheckout":
          "Please remove unavailable items from your cart before checkout.",
        "cart.unavailableItemsNotice":
          "Some items in your cart are out of stock. Remove these items before proceeding to checkout.",
        "cart.outOfStock": "Out of stock",
        "cart.clearCartTitle": "Clear Cart?",
        "cart.clearCartDescription": `Are you sure you want to remove all ${options?.count ?? ""} items from your cart?`,
        "cart.cancel": "Cancel",
        "cart.closeClearDialog": "Close",
        "cart.loading": "Loading cart",
        "cart.clearFailed": "Failed to clear cart",
        "cart.decreaseQuantity": "Decrease quantity",
        "cart.increaseQuantity": "Increase quantity",
        "cart.removeItem": "Remove item",
        "common.productFor": "for",
        "productCategories.engine": "Engine",
        "productCategories.car": "Car",
      };

      return translations[key] ?? options?.defaultValue ?? key;
    },
  }),
}));

/* Sample Item */
const cartItem: MockCartItem = {
  id: "1",
  sparepart_id: "101",
  brand: "Toyota",
  category: "Engine",
  vehicle_type: "Car",
  buying_price: 1000,
  image: "test.jpg",
  quantity: 2,
  is_available: true,
};

/* Helpers */
const renderComponent = () =>
  render(
    <MemoryRouter>
      <Cart />
    </MemoryRouter>
  );

const loadCart = () => {
  cartState = {
    ...cartState,
    items: [cartItem],
    total: 2000,
    loading: false,
  };
};

/* Setup */
beforeEach(() => {
  vi.clearAllMocks();

  cartState = {
    items: [],
    removeItem: removeItemMock,
    updateQuantity: updateQuantityMock,
    clearCart: clearCartMock,
    total: 0,
    loading: false,
  };

  authState = {
    isAuthenticated: false,
  };
});

afterEach(() => {
  cleanup();
});

describe("Cart Component", () => {
  it("renders empty cart message", () => {
    renderComponent();

    expect(
      screen.getByText("Your cart is empty")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Proceed to Checkout",
      })
    ).not.toBeInTheDocument();
  });

  it("renders a cart item", () => {
    loadCart();

    renderComponent();

    expect(
      screen.getByText("Toyota Engine for Car")
    ).toBeInTheDocument();

    expect(
      screen.getByText("KES 1,000")
    ).toBeInTheDocument();

    expect(
      screen.getByText("2")
    ).toBeInTheDocument();
  });

  it("renders subtotal and total", () => {
    loadCart();

    renderComponent();

    const totals = screen.getAllByText("KES 2,000");

    expect(totals.length).toBeGreaterThanOrEqual(2);
  });

  it("renders the item image", () => {
    loadCart();

    renderComponent();

    const image = screen.getByRole("img");

    expect(image).toHaveAttribute("src", "test.jpg");
    expect(image).toHaveAttribute("alt", "Toyota");
  });

  it("renders the table headers", () => {
    loadCart();

    renderComponent();

    expect(screen.getByText("Item")).toBeInTheDocument();
    expect(screen.getByText("Price")).toBeInTheDocument();
    expect(screen.getByText("Quantity")).toBeInTheDocument();
    expect(screen.getByText("Subtotal")).toBeInTheDocument();
    expect(screen.getByText("Actions")).toBeInTheDocument();
  });

  it("increments quantity", () => {
    loadCart();

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Increase quantity",
      })
    );

    expect(updateQuantityMock).toHaveBeenCalledWith("1", 3);
  });

  it("decrements quantity", () => {
    loadCart();

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Decrease quantity",
      })
    );

    expect(updateQuantityMock).toHaveBeenCalledWith("1", 1);
  });

  it("removes an item", () => {
    loadCart();

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove item",
      })
    );

    expect(removeItemMock).toHaveBeenCalledWith("1");
  });

  it("opens the clear cart confirmation dialog", () => {
    loadCart();

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear Cart",
      })
    );

    expect(
      screen.getByRole("dialog")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Clear Cart?")
    ).toBeInTheDocument();

    expect(clearCartMock).not.toHaveBeenCalled();
  });

  it("closes the clear cart dialog when Cancel is clicked", () => {
    loadCart();

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear Cart",
      })
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Cancel",
      })
    );

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();

    expect(clearCartMock).not.toHaveBeenCalled();
  });

  it("clears the cart when confirmation is accepted", async () => {
    loadCart();

    clearCartMock.mockResolvedValue(undefined);

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear Cart",
      })
    );

    const dialog = screen.getByRole("dialog");

    fireEvent.click(
      screen.getAllByRole("button", {
        name: "Clear Cart",
      }).at(-1)!
    );

    await waitFor(() => {
      expect(clearCartMock).toHaveBeenCalledTimes(1);
    });

    expect(dialog).not.toBeInTheDocument();
  });

  it("renders clear cart button", () => {
    loadCart();

    renderComponent();

    expect(
      screen.getByRole("button", {
        name: "Clear Cart",
      })
    ).toBeInTheDocument();
  });

  it("renders checkout button", () => {
    loadCart();

    renderComponent();

    expect(
      screen.getByRole("button", {
        name: "Proceed to Checkout",
      })
    ).toBeInTheDocument();
  });

  it("navigates to checkout when authenticated", async () => {
    loadCart();

    authState = {
      isAuthenticated: true,
    };

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Proceed to Checkout",
      })
    );

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/checkout");
    });

    expect(toast.error).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users to login", async () => {
    loadCart();

    authState = {
      isAuthenticated: false,
    };

    renderComponent();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Proceed to Checkout",
      })
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Please login to proceed with checkout"
      );

      expect(navigateMock).toHaveBeenCalledWith("/login", {
        state: {
          from: "/cart",
        },
      });
    });
  });

  it("does not allow checkout when unavailable items exist", () => {
    cartState = {
      ...cartState,
      items: [
        {
          ...cartItem,
          is_available: false,
        },
      ],
      total: 2000,
    };

    authState = {
      isAuthenticated: true,
    };

    renderComponent();

    expect(screen.getByRole("alert")).toBeInTheDocument();

    expect(
      screen.getByText("Out of stock")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Proceed to Checkout",
      })
    ).toBeDisabled();

    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("does not show checkout button when cart is empty", () => {
    renderComponent();

    expect(
      screen.queryByRole("button", {
        name: "Proceed to Checkout",
      })
    ).not.toBeInTheDocument();
  });
});
