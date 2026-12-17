import { createContext, useState, useContext, useEffect, useCallback, useRef, type ReactNode } from "react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { useAuth } from "./AuthContext";
import config from "../config";

export interface CartItem {
  id: string;
  sparepart_id: string;
  brand: string;
  category: string;
  vehicle_type: string;
  buying_price: number;
  image: string;
  quantity: number;
  is_available: boolean;
}

export interface SparePart {
  id: string;
  brand: string;
  category: string;
  vehicle_type: string;
  buying_price: number;
  image: string;
  is_available?: boolean;
}

interface BackendCartItem {
  id: string;
  sparepart: SparePart;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

interface CartResponse {
  items?: BackendCartItem[];
  total_quantity?: number;
  total_price?: number;
  message?: string;
  error?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: SparePart, qty?: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: (showToast?: boolean) => Promise<boolean>;
  loadCart: () => Promise<void>;
  total: number;
  itemCount: number;
  loading: boolean;
}

interface CartProviderProps {
  children: ReactNode;
}

interface CartWebSocketMessage {
  type?: string;
  event?: string;
  sparepart_id?: string;
}

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

const CartProvider = ({
  children,
}: CartProviderProps): React.JSX.Element => {
  const { user, authFetch, getAccessToken } = useAuth();
  const { t } = useTranslation();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const socketRef = useRef<WebSocket | null>(null);

  const translateCategory = (value: string): string => {
    const normalized = value.trim().toLowerCase();

    const aliases: Record<string, string> = {
      tyre: "tyre",
      tyres: "tyre",
      rim: "rim",
      rims: "rim",
      battery: "battery",
      batteries: "battery",
      filter: "filter",
      filters: "filter",
      "oil filter": "filter",
      "oil filters": "filter",
      sedan: "sedan",
      saloon: "sedan",
      suv: "suv",
      truck: "truck",
      lorry: "truck",
      bus: "bus",
    };

    const key = aliases[normalized] ?? normalized;
    const translationKey = `productCategories.${key}`;
    const translated = t(translationKey);

    return translated === translationKey ? value : translated;
  };

  const mapCartItems = (
    backendItems: BackendCartItem[]
  ): CartItem[] =>
    backendItems.map((cartItem) => ({
      id: cartItem.id,
      sparepart_id: cartItem.sparepart.id,
      brand: cartItem.sparepart.brand,
      category: cartItem.sparepart.category,
      vehicle_type: cartItem.sparepart.vehicle_type,
      buying_price: cartItem.unit_price,
      image: cartItem.sparepart.image,
      quantity: cartItem.quantity,
      is_available:
        cartItem.sparepart.is_available !== false,
    }));

  const loadCart = useCallback(async (): Promise<void> => {
    if (!user) {
      setItems([]);
      return;
    }

    setLoading(true);

    try {
      const response = await authFetch(
        `${config.API_BASE_URL}/cart/`,
        { method: "GET" }
      );

      let data: CartResponse = {};

      try {
        data = (await response.json()) as CartResponse;
      } catch {
        data = {};
      }

      if (!response.ok) {
        toast.error(
          data.message || data.error || t("cart.loadFailed")
        );
        return;
      }

      const backendItems = Array.isArray(data.items)
        ? data.items
        : [];

      setItems(mapCartItems(backendItems));
    } catch (error) {
      console.error("Failed to load cart:", error);
      toast.error(t("cart.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [user, authFetch, t]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  useEffect(() => {
    if (!user) {
      socketRef.current?.close();
      socketRef.current = null;
      return;
    }

    let disposed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleReconnect = (): void => {
      if (disposed || reconnectTimer) return;

      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        void connect();
      }, 3000);
    };

    const connect = async (): Promise<void> => {
      if (disposed) return;

      try {
        const token = await getAccessToken();

        if (disposed) return;

        if (!token) {
          scheduleReconnect();
          return;
        }

        const wsBaseUrl = config.API_BASE_URL
          .replace(/^http/, "ws")
          .replace(/\/+$/, "");

        const socket = new WebSocket(
          `${wsBaseUrl}/ws/buyer/?token=${encodeURIComponent(token)}`
        );

        socketRef.current = socket;

        socket.onmessage = (event: MessageEvent) => {
          try {
            const data = JSON.parse(
              event.data
            ) as CartWebSocketMessage;

            const eventType = data.type ?? data.event;

            if (
              eventType === "cart_item_unavailable" &&
              data.sparepart_id
            ) {
              const sparepartId = data.sparepart_id;

              setItems((previousItems) =>
                previousItems.map((item) =>
                  item.sparepart_id === sparepartId
                    ? { ...item, is_available: false }
                    : item
                )
              );
            }
          } catch (error) {
            console.error(
              "Failed to process cart WebSocket message:",
              error
            );
          }
        };

        socket.onclose = () => {
          if (
            !disposed &&
            socketRef.current === socket
          ) {
            socketRef.current = null;
            scheduleReconnect();
          }
        };

        socket.onerror = () => {
          socket.close();
        };
      } catch (error) {
        console.error(
          "Failed to connect to cart WebSocket:",
          error
        );

        scheduleReconnect();
      }
    };

    void connect();

    return () => {
      disposed = true;

      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }

      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [user, getAccessToken]);

  const addItem = async (
    item: SparePart,
    qty: number = 1
  ): Promise<void> => {
    if (!user) {
      toast.error(t("cart.loginRequired"));
      return;
    }

    if (item.is_available === false) {
      return;
    }

    if (!Number.isInteger(qty) || qty < 1) {
      toast.error(t("cart.invalidQuantity"));
      return;
    }

    const alreadyInCart = items.some(
      (cartItem) => cartItem.sparepart_id === item.id
    );

    if (alreadyInCart) {
      toast.info(t("cart.itemAlreadyInCart"));
      return;
    }

    try {
      const response = await authFetch(
        `${config.API_BASE_URL}/cart/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sparepart_id: item.id,
            quantity: qty,
          }),
        }
      );

      let data: BackendCartItem | CartResponse = {};

      try {
        data = (await response.json()) as
          | BackendCartItem
          | CartResponse;
      } catch {
        data = {};
      }

      if (!response.ok) {
        toast.error(
          "message" in data && data.message
            ? data.message
            : "error" in data && data.error
              ? data.error
              : t("cart.addFailed")
        );
        return;
      }

      await loadCart();

      toast.success(
        t("cart.addSuccess", {
          item: `${item.brand} ${translateCategory(item.category)} ${t("common.for")} ${translateCategory(item.vehicle_type)}`,
        })
      );
    } catch (error) {
      console.error("Failed to add item to cart:", error);
      toast.error(t("cart.addFailed"));
    }
  };

  const removeItem = async (id: string): Promise<void> => {
    if (!user) return;

    try {
      const response = await authFetch(
        `${config.API_BASE_URL}/cart/${id}/`,
        { method: "DELETE" }
      );

      let data: CartResponse = {};

      try {
        data = (await response.json()) as CartResponse;
      } catch {
        data = {};
      }

      if (!response.ok) {
        toast.error(
          data.message || data.error || t("cart.removeFailed")
        );
        return;
      }

      setItems((previousItems) =>
        previousItems.filter((item) => item.id !== id)
      );

      toast.success(t("cart.removeSuccess"));
    } catch (error) {
      console.error("Failed to remove cart item:", error);
      toast.error(t("cart.removeFailed"));
    }
  };

  const updateQuantity = async (
    id: string,
    quantity: number
  ): Promise<void> => {
    if (!user) return;

    const existingItem = items.find(
      (item) => item.id === id
    );

    if (existingItem?.is_available === false) {
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      await removeItem(id);
      return;
    }

    try {
      const response = await authFetch(
        `${config.API_BASE_URL}/cart/${id}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ quantity }),
        }
      );

      let data: BackendCartItem | CartResponse = {};

      try {
        data = (await response.json()) as
          | BackendCartItem
          | CartResponse;
      } catch {
        data = {};
      }

      if (!response.ok) {
        toast.error(
          "message" in data && data.message
            ? data.message
            : "error" in data && data.error
              ? data.error
              : t("cart.updateQuantityFailed")
        );
        return;
      }

      const updatedUnitPrice =
        "unit_price" in data &&
        typeof data.unit_price === "number"
          ? data.unit_price
          : null;

      setItems((previousItems) =>
        previousItems.map((item) =>
          item.id === id
            ? {
                ...item,
                quantity,
                ...(updatedUnitPrice !== null
                  ? { buying_price: updatedUnitPrice }
                  : {}),
              }
            : item
        )
      );
    } catch (error) {
      console.error("Failed to update cart quantity:", error);
      toast.error(t("cart.updateQuantityFailed"));
    }
  };

  const clearCart = async (
    showToast: boolean = true
  ): Promise<boolean> => {
    if (!user) {
      setItems([]);
      return true;
    }

    const cartItems = [...items];

    if (cartItems.length === 0) {
      setItems([]);
      return true;
    }

    try {
      const responses = await Promise.all(
        cartItems.map((item) =>
          authFetch(`${config.API_BASE_URL}/cart/${item.id}/`, {
            method: "DELETE",
          })
        )
      );

      const failedResponse = responses.find(
        (response) => !response.ok
      );

      if (failedResponse) {
        let data: CartResponse = {};

        try {
          data = (await failedResponse.json()) as CartResponse;
        } catch {
          data = {};
        }

        await loadCart();

        toast.error(
          data.message || data.error || t("cart.clearFailed")
        );

        return false;
      }

      setItems([]);

      if (showToast) {
        toast.success(t("cart.clearSuccess"), {
          autoClose: 1000,
        });
      }

      return true;
    } catch (error) {
      console.error("Failed to clear cart:", error);

      await loadCart();
      toast.error(t("cart.clearFailed"));

      return false;
    }
  };

  const availableItems = items.filter(
    (item) => item.is_available
  );

  const total = availableItems.reduce(
    (sum, item) => sum + item.buying_price * item.quantity,
    0
  );

  const itemCount = availableItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        loadCart,
        total,
        itemCount,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export { CartProvider };

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used within a CartProvider"
    );
  }

  return context;
};
