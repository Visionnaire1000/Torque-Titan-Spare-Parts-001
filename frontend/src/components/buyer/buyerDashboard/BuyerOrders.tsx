import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronUp, ChevronDown, PackageOpen, RefreshCw, Loader2, ArrowLeft } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../../../contexts/AuthContext";
import config from "../../../config";


interface SparePart {
  id: string;
  brand: string;
  category: string;
  vehicle_type: string;
  image: string;
  is_available?: boolean;
}

interface OrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  sparepart: SparePart;
}

interface Order {
  id: string;
  status: string;
  paid: boolean;
  total_quantity: number;
  total_price: number;
  payment_method: string | null;
  address: string;
  address_details?: {
    id: string;
    street: string;
    city: string;
    postal_code: string;
    country: string;
  } | null;
  created_at: string;
  items: OrderItem[];
}

interface ErrorStateProps {
  onRetry: () => void;
}

type SeenOrders = Record<string, string[]>;

interface BuyerOrdersLocationState {
  expandedOrderId?: string | null;
  restoreScrollY?: number;
}

const SkeletonOrderCard: React.FC = () => (
  <div className="relative mb-4 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-4">
    <div className="mb-4 flex items-center justify-between">
      <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200" />
      <div className="h-4 w-4 animate-pulse rounded bg-gray-200" />
    </div>

    <div className="mb-2 h-3 w-2/5 animate-pulse rounded bg-gray-200" />
    <div className="mb-2 h-3 w-1/3 animate-pulse rounded bg-gray-200" />
    <div className="mb-2 h-3 w-3/5 animate-pulse rounded bg-gray-200" />
    <div className="mb-2 h-3 w-1/2 animate-pulse rounded bg-gray-200" />

    <div className="mt-3 h-8 w-36 animate-pulse rounded-lg bg-gray-200" />

    <div className="mt-4 border-t border-gray-200 pt-4">
      {[1, 2].map((i) => (
        <div key={i} className="mt-3 flex gap-3">
          <div className="h-[70px] w-[70px] animate-pulse rounded-lg bg-gray-200" />

          <div className="flex-1">
            <div className="mb-2 h-3 w-4/5 animate-pulse rounded bg-gray-200" />
            <div className="mb-2 h-3 w-2/5 animate-pulse rounded bg-gray-200" />
            <div className="mb-2 h-3 w-2/5 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ErrorState: React.FC<ErrorStateProps> = ({ onRetry }) => {
  const { t } = useTranslation();

  return (
    <div className="flex h-[60vh] flex-col items-center justify-center px-5 text-center">
      <h2 className="mb-2 text-2xl font-semibold text-gray-900">
        {t("buyerOrders.errors.title")}
      </h2>

      <p className="mb-5 max-w-md text-[15px] text-gray-500">
        {t("buyerOrders.errors.loadDescription")}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-white transition hover:-translate-y-0.5 hover:bg-gray-800"
      >
        <RefreshCw size={18} />
        {t("common.retry")}
      </button>
    </div>
  );
};

const BuyerOrders: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { authFetch, getAccessToken } = useAuth();
  const location = useLocation();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("pending");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const [orderIdToCancel, setOrderIdToCancel] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  const [seenOrderIds, setSeenOrderIds] = useState<SeenOrders>(() => {
    try {
      const saved = localStorage.getItem("buyer_seen_order_ids");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const prevOrdersRef = useRef<Order[]>([]);
  const restoreScrollYRef = useRef<number | null>(null);
  const restoreExpandedOrderRef = useRef<string | null>(null);
  const initialRestoreRef = useRef<boolean>(false);
  const isRestoringRef = useRef<boolean>(false);
  const activeTabRef = useRef(activeTab);

  activeTabRef.current = activeTab;

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const tabs: string[] = [
    "pending",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const getStatusLabel = (status: string): string => {
    return t(`buyerOrders.statuses.${status.toLowerCase()}`, {
      defaultValue: status,
    });
  };

  const normalizeTranslationKey = (value: string): string => {
    return value
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "_");
  };

  const getSparePartLabel = (
    type: "categories" | "vehicleTypes",
    value: string,
  ): string => {
    const key = normalizeTranslationKey(value);

    return t(`buyerOrders.${type}.${key}`, {
      defaultValue: value,
    });
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration;

    window.history.scrollRestoration = "manual";

    return () => {
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("buyer_active_orders_tab", activeTab);
    window.dispatchEvent(new Event("buyerActiveOrdersTabUpdated"));
  }, [activeTab]);

  useEffect(() => {
    return () => {
      localStorage.removeItem("buyer_active_orders_tab");
      window.dispatchEvent(new Event("buyerActiveOrdersTabUpdated"));
    };
  }, []);

  useEffect(() => {
    const state = location.state as BuyerOrdersLocationState | null;

    if (!state) {
      return;
    }

    const hasScrollRestore = typeof state.restoreScrollY === "number";
    const hasExpandedOrder = typeof state.expandedOrderId === "string";

    if (hasScrollRestore || hasExpandedOrder) {
      initialRestoreRef.current = true;
      isRestoringRef.current = true;
    }

    if (hasScrollRestore) {
      restoreScrollYRef.current = state.restoreScrollY ?? null;
    }

    if (hasExpandedOrder) {
      restoreExpandedOrderRef.current = state.expandedOrderId ?? null;
    }
  }, [location.state]);

  useEffect(() => {
    if (!initialRestoreRef.current) {
      return;
    }

    const orderId = restoreExpandedOrderRef.current;

    if (!orderId) {
      return;
    }

    const order = orders.find(
      (currentOrder) => currentOrder.id === orderId,
    );

    if (!order) {
      return;
    }

    const restoredStatus = order.status.toLowerCase();

    if (
      activeTab !== restoredStatus &&
      tabs.includes(restoredStatus)
    ) {
      setActiveTab(restoredStatus);
    }

    setExpandedOrderId(orderId);
  }, [orders]);

  useLayoutEffect(() => {
    if (!initialRestoreRef.current || !isRestoringRef.current) {
      return;
    }

    if (loading || !orders.length) {
      return;
    }

    const restoreScrollY = restoreScrollYRef.current;
    const restoreOrderId = restoreExpandedOrderRef.current;

    if (restoreOrderId && expandedOrderId !== restoreOrderId) {
      return;
    }

    if (restoreScrollY === null) {
      initialRestoreRef.current = false;
      isRestoringRef.current = false;
      restoreExpandedOrderRef.current = null;
      return;
    }

    let cancelled = false;

    const restoreScroll = (): void => {
      if (cancelled) {
        return;
      }

      window.scrollTo({
        top: restoreScrollY,
        left: 0,
        behavior: "auto",
      });

      requestAnimationFrame(() => {
        if (cancelled) return;

        window.scrollTo({
          top: restoreScrollY,
          left: 0,
          behavior: "auto",
        });

        requestAnimationFrame(() => {
          if (cancelled) return;

          window.scrollTo({
            top: restoreScrollY,
            left: 0,
            behavior: "auto",
          });

          requestAnimationFrame(() => {
            if (cancelled) return;

            window.scrollTo({
              top: restoreScrollY,
              left: 0,
              behavior: "auto",
            });

            initialRestoreRef.current = false;
            isRestoringRef.current = false;
            restoreScrollYRef.current = null;
            restoreExpandedOrderRef.current = null;
          });
        });
      });
    };

    const images = Array.from(document.images);
    const pendingImages = images.filter((image) => !image.complete);

    if (pendingImages.length === 0) {
      restoreScroll();
    } else {
      let remaining = pendingImages.length;

      const handleImageLoad = (): void => {
        remaining -= 1;

        if (remaining <= 0) {
          restoreScroll();
        }
      };

      pendingImages.forEach((image) => {
        image.addEventListener("load", handleImageLoad, { once: true });
        image.addEventListener("error", handleImageLoad, { once: true });
      });

      const fallbackTimer = window.setTimeout(() => {
        restoreScroll();
      }, 1500);

      return () => {
        cancelled = true;
        window.clearTimeout(fallbackTimer);

        pendingImages.forEach((image) => {
          image.removeEventListener("load", handleImageLoad);
          image.removeEventListener("error", handleImageLoad);
        });
      };
    }

    return () => {
      cancelled = true;
    };
  }, [loading, orders, expandedOrderId]);

  const formatOrderTime = (
    dateString: string | null | undefined,
  ): string => {
    if (!dateString) {
      return "";
    }

    const value = String(dateString).trim();

    if (!value) {
      return "";
    }

    const utcDate =
      value.endsWith("Z") || /[+-]\d{2}:?\d{2}$/.test(value)
        ? new Date(value)
        : new Date(`${value}Z`);

    if (Number.isNaN(utcDate.getTime())) {
      console.error("Invalid order date:", dateString);
      return "";
    }

    return new Intl.DateTimeFormat(i18n.language || undefined, {
      timeZone,
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: i18n.language.startsWith("en"),
    }).format(utcDate);
  };

  const getOrderCreatedAt = (dateString: string): number => {
    const value = String(dateString).trim();

    if (!value) {
      return NaN;
    }

    const date =
      value.endsWith("Z") || /[+-]\d{2}:?\d{2}$/.test(value)
        ? new Date(value)
        : new Date(`${value}Z`);

    return date.getTime();
  };

  const canCancelOrder = (order: Order): boolean => {
    if (order.status.toLowerCase() !== "pending") {
      return false;
    }

    const createdAt = getOrderCreatedAt(order.created_at);

    if (!Number.isFinite(createdAt)) {
      return false;
    }

    const cancellationDeadline = createdAt + 60 * 60 * 1000;

    return currentTime < cancellationDeadline;
  };

  const getImageUrl = (
    image: string | null | undefined,
  ): string => {
    if (!image) {
      return "/placeholder.png";
    }

    const trimmedImage = image.trim();

    if (!trimmedImage) {
      return "/placeholder.png";
    }

    if (
      trimmedImage.startsWith("http://") ||
      trimmedImage.startsWith("https://") ||
      trimmedImage.startsWith("data:")
    ) {
      return trimmedImage;
    }

    if (trimmedImage.startsWith("/")) {
      return `${config.API_BASE_URL}${trimmedImage}`;
    }

    return `${config.API_BASE_URL}/${trimmedImage}`;
  };

  const fetchOrders = async (): Promise<Order[] | null> => {
    setLoading(true);
    setError("");

    try {
      const res = await authFetch(
        `${config.API_BASE_URL}/orders/`,
      );

      if (!res.ok) {
        throw new Error(t("buyerOrders.errors.fetchFailed"));
      }

      const data: Order[] = await res.json();
      const newOrders = Array.isArray(data) ? data : [];

      const hasChanged =
        JSON.stringify(prevOrdersRef.current) !==
        JSON.stringify(newOrders);

      if (hasChanged) {
        setOrders(newOrders);
        prevOrdersRef.current = newOrders;

        localStorage.setItem(
          "buyer_orders_cache",
          JSON.stringify(newOrders),
        );

        window.dispatchEvent(new Event("ordersUpdated"));
      }

      return newOrders;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : t("buyerOrders.errors.fetchFailed");

      setError(message);
      toast.error(message);

      return null;
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = (orderId: string): void => {
    if (cancellingOrderId) {
      return;
    }

    setOrderIdToCancel(orderId);
  };

  const confirmCancelOrder = async (): Promise<void> => {
    if (!orderIdToCancel || cancellingOrderId) {
      return;
    }

    const orderId = orderIdToCancel;

    setCancellingOrderId(orderId);

    try {
      const res = await authFetch(
        `${config.API_BASE_URL}/orders/${orderId}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "cancelled",
          }),
        },
      );

      const data: {
        error?: string;
        message?: string;
      } = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error ?? t("buyerOrders.errors.cancelFailed"),
        );
      }

      const refreshedOrders = await fetchOrders();

      const cancelledOrder = refreshedOrders?.find(
        (order) => order.id === orderId,
      );

      if (cancelledOrder?.status.toLowerCase() !== "cancelled") {
        throw new Error(
          t("buyerOrders.errors.cancellationProcessing"),
        );
      }

      setOrderIdToCancel(null);

      toast.success(
        data.message ?? t("buyerOrders.cancel.success"),
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : t("buyerOrders.errors.cancelFailed");

      toast.error(message);
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleTabClick = (tab: string): void => {
    if (isRestoringRef.current) {
      return;
    }

    activeTabRef.current = tab;
    setActiveTab(tab);

    localStorage.setItem("buyer_active_orders_tab", tab);
    window.dispatchEvent(new Event("buyerActiveOrdersTabUpdated"));

    const ordersInTab = orders.filter(
      (order) => order.status.toLowerCase() === tab,
    );

    const updatedSeen: SeenOrders = {
      ...seenOrderIds,
      [tab]: ordersInTab.map((order) => order.id),
    };

    setSeenOrderIds(updatedSeen);

    localStorage.setItem(
      "buyer_seen_order_ids",
      JSON.stringify(updatedSeen),
    );

    window.dispatchEvent(new Event("ordersUpdated"));
  };

  useEffect(() => {
    const ordersInTab = orders.filter(
      (order) => order.status.toLowerCase() === activeTab,
    );

    setSeenOrderIds((currentSeen) => {
      const seenSet = new Set(currentSeen[activeTab] ?? []);

      ordersInTab.forEach((order) => {
        seenSet.add(order.id);
      });

      const updatedSeen: SeenOrders = {
        ...currentSeen,
        [activeTab]: Array.from(seenSet),
      };

      localStorage.setItem(
        "buyer_seen_order_ids",
        JSON.stringify(updatedSeen),
      );

      return updatedSeen;
    });

    window.dispatchEvent(new Event("ordersUpdated"));
  }, [activeTab, orders]);

  useEffect(() => {
    void fetchOrders();

    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let reconnectDelay = 1000;
    let manuallyClosed = false;

    const connect = async (): Promise<void> => {
      const token = await getAccessToken();

      if (!token || manuallyClosed) {
        return;
      }

      const wsBaseUrl = config.API_BASE_URL
        .replace(/^http/, "ws")
        .replace(/\/+$/, "");

      const currentSocket = new WebSocket(
        `${wsBaseUrl}/ws/buyer/?token=${encodeURIComponent(token)}`,
      );

      socket = currentSocket;

      currentSocket.onopen = () => {
        reconnectDelay = 1000;
      };

      currentSocket.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);

          if (
            data.type === "order_status_updated" ||
            data.event === "order_status_updated"
          ) {
            const orderId = data.order_id;
            const status = data.status?.toLowerCase();

            if (!orderId || !status) {
              return;
            }

            const updatedOrders = prevOrdersRef.current.map((order) =>
              order.id === orderId
                ? { ...order, status }
                : order,
            );

            prevOrdersRef.current = updatedOrders;

            localStorage.setItem(
              "buyer_orders_cache",
              JSON.stringify(updatedOrders),
            );

            if (activeTabRef.current === status) {
              setSeenOrderIds((currentSeen) => {
                const seenSet = new Set(currentSeen[status] ?? []);
                seenSet.add(orderId);

                const updatedSeen: SeenOrders = {
                  ...currentSeen,
                  [status]: Array.from(seenSet),
                };

                localStorage.setItem(
                  "buyer_seen_order_ids",
                  JSON.stringify(updatedSeen),
                );

                return updatedSeen;
              });
            }

            setOrders(updatedOrders);

            window.dispatchEvent(new Event("ordersUpdated"));
          }
        } catch (err) {
          console.error("Invalid buyer WebSocket message:", err);
        }
      };

      currentSocket.onclose = (event) => {
        if (
          manuallyClosed ||
          event.code === 4401 ||
          event.code === 4403
        ) {
          return;
        }

        reconnectTimer = window.setTimeout(() => {
          reconnectDelay = Math.min(reconnectDelay * 2, 30000);
          void connect();
        }, reconnectDelay);
      };

      currentSocket.onerror = () => {
        currentSocket.close();
      };
    };

    void connect();

    return () => {
      manuallyClosed = true;

      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }

      socket?.close();
    };
  }, [getAccessToken]);

  const groupedOrders: Record<string, Order[]> = orders.reduce(
    (acc, order) => {
      const status = order.status.toLowerCase();

      if (!acc[status]) {
        acc[status] = [];
      }

      acc[status].push(order);
      return acc;
    },
    {} as Record<string, Order[]>,
  );

  Object.keys(groupedOrders).forEach((status) => {
    groupedOrders[status].sort((a, b) => {
      const dateA = a.created_at
        ? new Date(a.created_at).getTime()
        : 0;

      const dateB = b.created_at
        ? new Date(b.created_at).getTime()
        : 0;

      return (
        (Number.isFinite(dateB) ? dateB : 0) -
        (Number.isFinite(dateA) ? dateA : 0)
      );
    });
  });

  const getBadgeCount = (tab: string): number => {
    const ordersInTab = groupedOrders[tab] ?? [];
    const seenIds = new Set(seenOrderIds[tab] ?? []);

    return ordersInTab.filter(
      (order) => !seenIds.has(order.id),
    ).length;
  };

  const getPaymentMethodLabel = (
    paymentMethod: string | null,
  ): string => {
    switch (paymentMethod?.toLowerCase()) {
      case "stripe":
        return t("buyerOrders.paymentMethods.card");

      case "mpesa":
        return "M-PESA";

      case "airtel":
        return t("buyerOrders.paymentMethods.airtel");

      case "paypal":
        return "PayPal";

      default:
        return paymentMethod || t("common.notAvailable");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto mt-2 max-w-[900px] px-5 min-[481px]:ml-[140px]">
        <div className="mb-4 flex gap-3">
          {tabs.map((_, i) => (
            <div
              key={i}
              className="h-8 w-[90px] animate-pulse rounded-full bg-gray-200"
            />
          ))}
        </div>

        {[1, 2, 3].map((i) => (
          <SkeletonOrderCard key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState onRetry={() => void fetchOrders()} />;
  }

  if (!orders.length) {
    return (
      <div className="mt-22 flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-md rounded-2xl bg-white p-10 text-center shadow-lg shadow-black/5">
          <PackageOpen
            size={48}
            className="mx-auto mb-4 text-gray-400"
          />

          <h2 className="mb-3 text-2xl font-semibold text-gray-900">
            {t("buyerOrders.empty.title")}
          </h2>

          <p className="mb-6 text-gray-500">
            {t("buyerOrders.empty.description")}
          </p>

          <Link
            to="/"
            className="inline-block rounded-lg bg-gray-900 px-5 py-2.5 text-white transition hover:-translate-y-0.5 hover:bg-gray-800"
          >
            {t("buyerOrders.empty.browseProducts")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="
        mx-auto
        mt-[110px]
        mb-[70px]
        w-full
        max-w-[900px]
        px-4
        sm:px-5
        lg:ml-[140px]
        max-[480px]:mb-10
        max-[480px]:mt-[150px]
        max-[780px]:mt-[150px]
      "
    >
      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="colored"
      />

      <Link
        to="/"
        className="mb-10 mt-[-20px] inline-flex items-center justify-start rounded-md p-2 text-[rgb(0,64,128)] transition-colors hover:bg-[#eaf2f8]"
      >
        <ArrowLeft size={30} />
      </Link>

      {orderIdToCancel && (
        <div
          className="
            fixed
            inset-0
            z-[9999]
            flex
            items-center
            justify-center
            bg-black/50
            px-4
          "
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-order-title"
        >
          <div
            className="
              w-full
              max-w-[330px]
              rounded-xl
              bg-white
              p-6
              shadow-2xl
              sm:p-7
            "
          >
            {cancellingOrderId ? (
              <div className="flex flex-col items-center text-center">
                <Loader2
                  size={38}
                  className="animate-spin text-red-600"
                />

                <h2 className="mt-4 text-lg font-semibold text-gray-900 sm:text-xl">
                  {t("buyerOrders.cancel.processingTitle")}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  {t("buyerOrders.cancel.processingDescription")}
                </p>
              </div>
            ) : (
              <>
                <h2
                  id="cancel-order-title"
                  className="
                    text-lg
                    font-semibold
                    text-gray-900
                    sm:text-xl
                  "
                >
                  {t("buyerOrders.cancel.confirmTitle")}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  {t("buyerOrders.cancel.confirmDescription")}
                </p>

                <div className="mt-6 mr-10 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setOrderIdToCancel(null)}
                    className="
                      rounded-md
                      bg-gray-200
                      px-4
                      py-2
                      text-sm
                      font-semibold
                      text-gray-800
                      transition
                      cursor-pointer
                      hover:bg-gray-300
                    "
                  >
                    {t("common.no")}
                  </button>

                  <button
                    type="button"
                    onClick={confirmCancelOrder}
                    className="
                      rounded-md
                      bg-red-600
                      px-4
                      py-2
                      text-sm
                      font-semibold
                      text-white
                      shadow-sm
                      transition
                      cursor-pointer
                      hover:bg-red-700
                      hover:shadow-md
                    "
                  >
                    {t("buyerOrders.cancel.confirmButton")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div
        className="
          mb-5
          flex
          w-full
          overflow-x-auto
          border-b-2
          border-gray-300
          scrollbar-hide
        "
      >
        {tabs.map((tab) => {
          const count = getBadgeCount(tab);

          return (
            <button
              type="button"
              key={tab}
              onClick={() => handleTabClick(tab)}
              className={`
                relative
                min-w-[120px]
                flex-1
                flex-shrink-0
                border-b-[3px]
                px-3
                py-3
                text-sm
                font-bold
                transition-all
                duration-300
                sm:text-base
                cursor-pointer
                hover:text-[#004080]
                ${
                  activeTab === tab
                    ? "border-[#004080] text-[#004080]"
                    : "border-transparent text-black"
                }
              `}
            >
              {getStatusLabel(tab)}

              {count > 0 && (
                <span
                  className="
                    absolute
                    -right-[44px]
                    top-0
                    inline-flex
                    h-[18px]
                    min-w-[18px]
                    items-center
                    justify-center
                    rounded-full
                    bg-gradient-to-br
                    from-red-500
                    to-red-600
                    px-1.5
                    text-[11px]
                    font-semibold
                    text-white
                    shadow-md
                    shadow-red-500/30
                    animate-pulse
                    max-[480px]:right-0
                    sm:right-4
                    lg:right-6
                  "
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {groupedOrders[activeTab]?.length ? (
          groupedOrders[activeTab].map((order: Order) => {
            const cancellationAvailable = canCancelOrder(order);
            const isCancelling = cancellingOrderId === order.id;

            return (
              <div
                key={order.id}
                className="
                  w-full
                  rounded-lg
                  border
                  border-gray-300
                  bg-gray-50
                  p-4
                  transition-shadow
                  duration-300
                  hover:shadow-lg
                "
              >
                <div
                  onClick={() => {
                    if (!isCancelling) {
                      setExpandedOrderId(
                        expandedOrderId === order.id
                          ? null
                          : order.id,
                      );
                    }
                  }}
                  className="
                    mb-3
                    flex
                    cursor-pointer
                    flex-wrap
                    items-center
                    justify-between
                    gap-2
                    text-base
                  "
                >
                  <strong>
                    {t("buyerOrders.orderNumber", {
                      id: order.id,
                    })}
                  </strong>

                  <span className="font-semibold uppercase text-[#004080]">
                    {getStatusLabel(order.status)}
                  </span>

                  <span className="cursor-pointer">
                    {expandedOrderId === order.id ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </span>
                </div>

                <div className="space-y-2 text-[15px]">
                  <div>
                    <span className="font-semibold">
                      {t("buyerOrders.fields.totalItems")}
                    </span>{" "}
                    {order.total_quantity}
                  </div>

                  <div>
                    <span className="font-semibold">
                      {t("buyerOrders.fields.totalCost")}
                    </span>

                    <span className="ml-2 font-semibold text-red-600">
                      KES{" "}
                      {order.total_price?.toLocaleString(i18n.language) ??
                        "0"}
                    </span>
                  </div>

                  <div>
                    <span className="font-semibold">
                      {t("buyerOrders.fields.paymentMethod")}
                    </span>{" "}
                    <span className="font-medium text-[#004080]">
                      {getPaymentMethodLabel(order.payment_method)}
                    </span>
                  </div>

                  <div>
                    <span className="font-semibold">
                      {t("buyerOrders.fields.shippingAddress")}
                    </span>{" "}
                    {order.address || t("common.notAvailable")}
                  </div>

                  <div>
                    <span className="font-semibold">
                      {t("buyerOrders.fields.createdAt")}
                    </span>{" "}
                    {formatOrderTime(order.created_at)}

                    <small className="ml-2 text-xs text-gray-500">
                      ({timeZone})
                    </small>
                  </div>
                </div>

                {order.status.toLowerCase() === "pending" && (
                  <button
                    type="button"
                    disabled={
                      !cancellationAvailable ||
                      cancellingOrderId !== null
                    }
                    onClick={() => {
                      if (
                        cancellationAvailable &&
                        !cancellingOrderId
                      ) {
                        cancelOrder(order.id);
                      }
                    }}
                    className={`
                      mt-4
                      flex
                      items-center
                      gap-2
                      rounded-md
                      px-4
                      py-2
                      text-sm
                      font-medium
                      text-white
                      transition
                      cursor-pointer
                      ${
                        cancellationAvailable && !cancellingOrderId
                          ? "bg-red-600 hover:bg-red-700"
                          : "cursor-not-allowed bg-gray-400 opacity-60"
                      }
                    `}
                  >
                    {isCancelling ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                        {t("buyerOrders.cancel.cancelling")}
                      </>
                    ) : cancellationAvailable ? (
                      t("buyerOrders.cancel.button")
                    ) : (
                      t("buyerOrders.cancel.expired")
                    )}
                  </button>
                )}

                {expandedOrderId === order.id &&
                  Array.isArray(order.items) &&
                  order.items.length > 0 && (
                    <div className="mt-4 border-t border-gray-200 pt-4">
                      {order.items.map((item: OrderItem) => (
                        <div
                          key={item.id}
                          className="
                            mb-4
                            flex
                            flex-col
                            gap-4
                            border-b
                            border-dashed
                            border-gray-300
                            pb-4
                            sm:flex-row
                          "
                        >
                          {item.sparepart.is_available === false ? (
                            <button
                              type="button"
                              onClick={() =>
                                toast.error(
                                  t("buyerOrders.itemOutOfStock", {
                                    defaultValue: "This item is out of stock and is no longer available.",
                                  }),
                                )
                              }
                              aria-label={t("buyerOrders.itemOutOfStock", {
                                defaultValue: "This item is out of stock and is no longer available.",
                              })}
                              className="relative block"
                            >
                              <img
                                src={getImageUrl(item.sparepart.image)}
                                alt={item.sparepart.brand}
                                className="h-16 w-16 rounded object-cover opacity-50 grayscale"
                              />

                              <span className="absolute inset-0 flex items-center justify-center rounded bg-black/40 px-1 text-center text-xs font-semibold text-white">
                                {t("buyerOrders.outOfStock", {
                                  defaultValue: "Out of stock",
                                })}
                              </span>
                            </button>
                          ) : (
                            <Link
                              to={`/items/${item.sparepart.id}`}
                              state={{
                                from: location.pathname,
                                restoreScrollY: window.scrollY,
                                expandedOrderId: order.id,
                              }}
                            >
                              <img
                                src={getImageUrl(item.sparepart.image)}
                                alt={item.sparepart.brand}
                                className="h-16 w-16 rounded object-cover"
                              />
                            </Link>
                          )}

                          <div className="flex-1 text-center sm:text-left">
                            <strong className="block text-base">
                              {item.sparepart.brand}{" "}
                              {getSparePartLabel(
                                "categories",
                                item.sparepart.category,
                              )}{" "}
                              {t("buyerOrders.sparePartFor")}{" "}
                              {getSparePartLabel(
                                "vehicleTypes",
                                item.sparepart.vehicle_type,
                              )}
                            </strong>

                            <p className="mt-2">
                              <span className="font-semibold">
                                {t("buyerOrders.fields.quantity")}
                              </span>{" "}
                              {item.quantity}
                            </p>

                            <p className="mt-1">
                              <span className="font-semibold">
                                {t("buyerOrders.fields.unitPrice")}
                              </span>{" "}
                              KES{" "}
                              {item.unit_price?.toLocaleString(
                                i18n.language,
                              ) ?? "0"}
                            </p>

                            <p className="mt-1">
                              <span className="font-semibold">
                                {t("buyerOrders.fields.subtotal")}
                              </span>{" "}
                              <span className="font-semibold text-red-600">
                                KES{" "}
                                {item.subtotal?.toLocaleString(
                                  i18n.language,
                                ) ?? "0"}
                              </span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            );
          })
        ) : (
          <div
            className="
              flex
              min-h-[300px]
              flex-col
              items-center
              justify-center
              py-10
              text-center
            "
          >
            <PackageOpen
              size={42}
              className="mb-4 text-gray-400"
            />

            <h3 className="text-xl font-semibold text-gray-900">
              {t("buyerOrders.empty.noStatusOrders", {
                status: getStatusLabel(activeTab).toLowerCase(),
              })}
            </h3>

            <p className="mt-2 max-w-md text-sm text-gray-500">
              {t(`buyerOrders.empty.${activeTab}`, {
                defaultValue: "",
              })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BuyerOrders;
