import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, Home, User, Package, MessageSquare, ChartNoAxesCombined } from "lucide-react";

import { useAuth } from "../../../contexts/AuthContext";
import config from "../../../config";
import LanguageSelector from "../../buyer/buyerDashboard/LanguageSelector";
import "../../../styles/admin/adminNavbar.css";

interface Order {
  id: string;
  status: string;
}

interface SeenOrderIds {
  pending: string[];
  shipped: string[];
  delivered: string[];
  cancelled: string[];
}

interface ReviewNotification {
  event_id: string;
  review_id: string;
  created_at: string;
}

interface AdminWebSocketMessage {
  type: string;
  data?: {
    event_id?: string;
    review_id?: string;
    order_id?: string;
    id?: string;
    status?: string;
    [key: string]: unknown;
  };
}

const AdminNavbar = () => {
  const { t } = useTranslation();
  const { logout, user, getAccessToken } = useAuth();

  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [newReviewsCount, setNewReviewsCount] = useState<number>(0);
  const [orderNotifications, setOrderNotifications] = useState<number>(0);

  const navigate = useNavigate();
  const location = useLocation();

  /* ---------------- Active Orders Tab ---------------- */
  const getActiveOrdersTab = useCallback((): string | null => {
    if (!window.location.pathname.startsWith("/admin-orders")) {
      return null;
    }

    return (
      new URLSearchParams(window.location.search).get("tab") ||
      "pending"
    ).toLowerCase();
  }, []);

  /* ---------------- Order Notifications ---------------- */
  const calculateOrderNotifications = useCallback((): void => {
    try {
      const orders: Order[] = JSON.parse(
        localStorage.getItem("admin_orders_cache") || "[]"
      );

      const seenRaw: Partial<SeenOrderIds> = JSON.parse(
        localStorage.getItem("admin_seen_order_ids") || "{}"
      );

      const activeTab = getActiveOrdersTab();

      const tabsToCount = ["pending", "cancelled"];

      let total = 0;

      tabsToCount.forEach((tab) => {
        if (activeTab === tab) {
          return;
        }

        const seenIds = new Set(
          seenRaw[tab as keyof SeenOrderIds] || []
        );

        const unseenCount = orders.filter(
          (order) =>
            order.status?.toLowerCase() === tab &&
            !seenIds.has(order.id)
        ).length;

        total += unseenCount;
      });

      setOrderNotifications(total);
    } catch {
      setOrderNotifications(0);
    }
  }, [getActiveOrdersTab]);

  /* ---------------- Review Notifications ---------------- */
  const calculateReviewNotifications = useCallback((): void => {
    try {
      const notifications: ReviewNotification[] = JSON.parse(
        localStorage.getItem("admin_review_notifications") || "[]"
      );

      const seenIds: string[] = JSON.parse(
        localStorage.getItem("admin_seen_review_notification_ids") || "[]"
      );

      const seenSet = new Set(seenIds);

      const uniqueUnreadIds = new Set(
        notifications
          .filter(
            (notification) =>
              notification.event_id &&
              !seenSet.has(notification.event_id)
          )
          .map((notification) => notification.event_id)
      );

      setNewReviewsCount(uniqueUnreadIds.size);
    } catch {
      setNewReviewsCount(0);
    }
  }, []);

  /* ---------------- Mark Orders As Seen ---------------- */
  const markOrdersAsSeen = (): void => {
    try {
      const orders: Order[] = JSON.parse(
        localStorage.getItem("admin_orders_cache") || "[]"
      );

      const seenRaw: Partial<SeenOrderIds> = JSON.parse(
        localStorage.getItem("admin_seen_order_ids") || "{}"
      );

      const pendingIds = orders
        .filter((order) => order.status?.toLowerCase() === "pending")
        .map((order) => order.id);

      const updatedSeen: SeenOrderIds = {
        pending: Array.from(
          new Set([...(seenRaw.pending || []), ...pendingIds])
        ),
        shipped: seenRaw.shipped || [],
        delivered: seenRaw.delivered || [],
        cancelled: seenRaw.cancelled || [],
      };

      localStorage.setItem(
        "admin_seen_order_ids",
        JSON.stringify(updatedSeen)
      );

      calculateOrderNotifications();

      window.dispatchEvent(new Event("admin_orders_updated"));
    } catch (error) {
      console.error("Unable to mark orders as seen:", error);
    }
  };

  /* ---------------- Mark Individual Order As Seen ---------------- */
  const markOrderAsSeen = (orderId: string, status: string): void => {
    const normalizedStatus = status.toLowerCase();

    if (
      normalizedStatus !== "pending" &&
      normalizedStatus !== "cancelled"
    ) {
      return;
    }

    try {
      const seenRaw: Partial<SeenOrderIds> = JSON.parse(
        localStorage.getItem("admin_seen_order_ids") || "{}"
      );

      const updatedSeen: SeenOrderIds = {
        pending: seenRaw.pending || [],
        shipped: seenRaw.shipped || [],
        delivered: seenRaw.delivered || [],
        cancelled: seenRaw.cancelled || [],
      };

      if (!updatedSeen[normalizedStatus].includes(orderId)) {
        updatedSeen[normalizedStatus].push(orderId);
      }

      localStorage.setItem(
        "admin_seen_order_ids",
        JSON.stringify(updatedSeen)
      );
    } catch (error) {
      console.error("Unable to mark order as seen:", error);
    }
  };

  /* ---------------- Mark Active Tab Orders As Seen ---------------- */
  const markActiveTabOrdersAsSeen = useCallback((): void => {
    const activeTab = getActiveOrdersTab();

    if (
      activeTab !== "pending" &&
      activeTab !== "cancelled"
    ) {
      calculateOrderNotifications();
      return;
    }

    try {
      const orders: Order[] = JSON.parse(
        localStorage.getItem("admin_orders_cache") || "[]"
      );

      const seenRaw: Partial<SeenOrderIds> = JSON.parse(
        localStorage.getItem("admin_seen_order_ids") || "{}"
      );

      const activeOrderIds = orders
        .filter(
          (order) =>
            order.status?.toLowerCase() === activeTab
        )
        .map((order) => order.id);

      const updatedSeen: SeenOrderIds = {
        pending: seenRaw.pending || [],
        shipped: seenRaw.shipped || [],
        delivered: seenRaw.delivered || [],
        cancelled: seenRaw.cancelled || [],
      };

      updatedSeen[activeTab] = Array.from(
        new Set([
          ...updatedSeen[activeTab],
          ...activeOrderIds,
        ])
      );

      localStorage.setItem(
        "admin_seen_order_ids",
        JSON.stringify(updatedSeen)
      );

      calculateOrderNotifications();

      window.dispatchEvent(new Event("admin_orders_updated"));
    } catch (error) {
      console.error("Unable to mark active tab orders as seen:", error);
    }
  }, [getActiveOrdersTab, calculateOrderNotifications]);

  /* ---------------- Notification Listeners ---------------- */
  useEffect(() => {
    calculateOrderNotifications();
    calculateReviewNotifications();

    const handleOrders = (): void => {
      calculateOrderNotifications();
    };

    const handleReviews = (): void => {
      calculateReviewNotifications();
    };

    const handleStorage = (event: StorageEvent): void => {
      if (
        event.key === "admin_orders_cache" ||
        event.key === "admin_seen_order_ids"
      ) {
        calculateOrderNotifications();
      }

      if (
        event.key === "admin_review_notifications" ||
        event.key === "admin_seen_review_notification_ids"
      ) {
        calculateReviewNotifications();
      }
    };

    window.addEventListener("admin_orders_updated", handleOrders);
    window.addEventListener("admin_reviews_updated", handleReviews);
    window.addEventListener(
      "admin_review_notifications_updated",
      handleReviews
    );
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("admin_orders_updated", handleOrders);
      window.removeEventListener("admin_reviews_updated", handleReviews);
      window.removeEventListener(
        "admin_review_notifications_updated",
        handleReviews
      );
      window.removeEventListener("storage", handleStorage);
    };
  }, [user, calculateOrderNotifications, calculateReviewNotifications]);

  /* ---------------- Active Tab Changes ---------------- */
  useEffect(() => {
    markActiveTabOrdersAsSeen();
  }, [location.pathname, location.search, markActiveTabOrdersAsSeen]);

  /* ---------------- Admin WebSocket ---------------- */
  useEffect(() => {
    if (!user || !["admin", "super_admin"].includes(user.role)) {
      return;
    }

    let manuallyClosed = false;
    let reconnectDelay = 1000;
    let reconnectTimer: number | undefined;
    let socket: WebSocket | null = null;

    const connect = async (): Promise<void> => {
      if (manuallyClosed) return;

      try {
        const token = await getAccessToken();

        if (!token || manuallyClosed) return;

        const wsBaseUrl = config.API_BASE_URL
          .replace(/^http/, "ws")
          .replace(/\/+$/, "");

        const currentSocket = new WebSocket(
          `${wsBaseUrl}/ws/admin/?token=${encodeURIComponent(token)}`
        );

        socket = currentSocket;

        currentSocket.onopen = () => {
          reconnectDelay = 1000;
        };

        currentSocket.onmessage = (event: MessageEvent): void => {
          try {
            const message: AdminWebSocketMessage = JSON.parse(event.data);
            const data = message.data;

            if (!data) return;

            /* ---------- New Review ---------- */
            if (message.type === "admin_new_review") {
              if (!data.review_id) return;

              const eventId = String(data.event_id || data.review_id);
              const reviewId = String(data.review_id);

              const notifications: ReviewNotification[] = JSON.parse(
                localStorage.getItem("admin_review_notifications") || "[]"
              );

              const alreadyReceived = notifications.some(
                (notification) =>
                  String(notification.event_id) === eventId
              );

              if (!alreadyReceived) {
                notifications.push({
                  event_id: eventId,
                  review_id: reviewId,
                  created_at: new Date().toISOString(),
                });

                localStorage.setItem(
                  "admin_review_notifications",
                  JSON.stringify(notifications)
                );
              }

              calculateReviewNotifications();

              window.dispatchEvent(
                new Event("admin_review_notifications_updated")
              );

              window.dispatchEvent(
                new Event("admin_reviews_updated")
              );
            }

            /* ---------- Review Counts ---------- */
            if (message.type === "admin_review_counts_updated") {
              localStorage.setItem(
                "admin_reviews_counts",
                JSON.stringify(data)
              );

              window.dispatchEvent(
                new CustomEvent("admin_review_counts_updated", {
                  detail: data,
                })
              );
            }

            /* ---------- Order Updated ---------- */
            if (message.type === "admin_order_updated") {
              const orderId = data.order_id || data.id;
              const status = data.status;

              if (!orderId || !status) return;

              const normalizedStatus = String(status).toLowerCase();

              const orders: Order[] = JSON.parse(
                localStorage.getItem("admin_orders_cache") || "[]"
              );

              const existingIndex = orders.findIndex(
                (order) => order.id === String(orderId)
              );

              if (existingIndex >= 0) {
                orders[existingIndex] = {
                  ...orders[existingIndex],
                  status: normalizedStatus,
                };
              } else {
                orders.push({
                  id: String(orderId),
                  status: normalizedStatus,
                });
              }

              localStorage.setItem(
                "admin_orders_cache",
                JSON.stringify(orders)
              );

              const currentTab = getActiveOrdersTab();

              if (currentTab === normalizedStatus) {
                markOrderAsSeen(
                  String(orderId),
                  normalizedStatus
                );
              }

              calculateOrderNotifications();

              window.dispatchEvent(
                new Event("admin_orders_updated")
              );

              window.dispatchEvent(
                new Event("admin_order_status_received")
              );
            }

            /* ---------- Revenue Analytics ---------- */
            if (message.type === "admin_revenue_analytics_updated") {
              window.dispatchEvent(
                new CustomEvent("admin_revenue_analytics_updated", {
                  detail: data,
                })
              );
            }
          } catch (error) {
            console.error("Invalid admin WebSocket message:", error);
          }
        };

        currentSocket.onclose = (event: CloseEvent): void => {
          if (
            manuallyClosed ||
            event.code === 4401 ||
            event.code === 4403
          ) {
            return;
          }

          reconnectTimer = window.setTimeout(() => {
            reconnectTimer = undefined;
            void connect();
          }, reconnectDelay);

          reconnectDelay = Math.min(reconnectDelay * 2, 30000);
        };

        currentSocket.onerror = (): void => {
          currentSocket.close();
        };
      } catch (error) {
        console.error("Admin WebSocket connection failed:", error);

        if (!manuallyClosed) {
          reconnectTimer = window.setTimeout(() => {
            reconnectTimer = undefined;
            void connect();
          }, reconnectDelay);

          reconnectDelay = Math.min(reconnectDelay * 2, 30000);
        }
      }
    };

    void connect();

    return () => {
      manuallyClosed = true;

      if (reconnectTimer !== undefined) {
        window.clearTimeout(reconnectTimer);
      }

      socket?.close();
    };
  }, [
    user,
    getAccessToken,
    getActiveOrdersTab,
    calculateReviewNotifications,
    calculateOrderNotifications,
  ]);

  /* ---------------- Active Tab ---------------- */
  const getActiveTabClass = (tabRoute: string): string => {
    if (tabRoute === "/admin-orders") {
      return location.pathname.startsWith("/admin-orders")
        ? "active-tab"
        : "";
    }

    if (tabRoute === "/admin-reviews") {
      return location.pathname.startsWith("/admin-reviews")
        ? "active-tab"
        : "";
    }

    if (tabRoute === "/") {
      return location.pathname === "/" ? "active-tab" : "";
    }

    if (tabRoute === "/analytics") {
      return location.pathname.startsWith("/analytics")
        ? "active-tab"
        : "";
    }

    if (tabRoute === "/super-admin-account") {
      return location.pathname === "/super-admin-account"
        ? "active-tab"
        : "";
    }

    if (tabRoute === "/account-management") {
      return location.pathname === "/account-management"
        ? "active-tab"
        : "";
    }

    return "";
  };

  /* ---------------- Render ---------------- */
  return (
    <nav className={`admin-navbar ${user ? "logged-in" : "logged-out"}`}>
      <div className="logo">
        <img
          src="https://i.imgur.com/wVCDyd7.png"
          alt="logo"
        />
      </div>

      <LanguageSelector />

      <div className="dashboard-dropdown">
        <button
          className="dashboard-button"
          onClick={() => setShowDropdown(!showDropdown)}
          title={t("adminNavbar.dashboard")}
          aria-label={t("adminNavbar.dashboard")}
        >
          <Menu />
        </button>

        {showDropdown && (
          <div className="dropdown-menu">
            <NavLink
              to="/"
              className={`tab ${getActiveTabClass("/")}`}
            >
              <Home size={18} />
              {t("adminNavbar.home")}
            </NavLink>

            <div
              className={`tab orders-tab ${getActiveTabClass(
                "/admin-orders"
              )}`}
              onClick={() => {
                markOrdersAsSeen();
                navigate("/admin-orders?tab=pending");
              }}
            >
              <div className="orders-icon-wrapper">
                <Package size={20} />

                {orderNotifications > 0 && (
                  <span className="notification-badge">
                    {orderNotifications > 9 ? "9+" : orderNotifications}
                  </span>
                )}
              </div>

              {t("adminNavbar.orders")}
            </div>

            <NavLink
              to="/admin-reviews"
              className={`tab review-tab ${getActiveTabClass(
                "/admin-reviews"
              )}`}
            >
              <div className="icon-wrapper">
                <MessageSquare size={18} />

                {newReviewsCount > 0 && (
                  <span className="notification-badge">
                    {newReviewsCount > 9 ? "9+" : newReviewsCount}
                  </span>
                )}
              </div>

              {t("adminNavbar.reviews")}
            </NavLink>

            <NavLink
              to="/analytics"
              className={`tab ${getActiveTabClass("/analytics")}`}
            >
              <ChartNoAxesCombined size={18} />
              {t("adminNavbar.revenueAnalytics")}
            </NavLink>

            <NavLink
              to="/account-management"
              className={`tab ${getActiveTabClass(
                "/account-management"
              )}`}
            >
              <User size={18} />
              {t("adminNavbar.account")}
            </NavLink>

            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              {t("adminNavbar.logout")}
            </button>
          </div>
        )}
      </div>

      <div className="right-section">
        {!user && (
          <Link to="/login" className="login">
            {t("adminNavbar.login")}
          </Link>
        )}

        {!user && (
          <Link to="/register" className="register">
            {t("adminNavbar.register")}
          </Link>
        )}
      </div>
    </nav>
  );
};

export default AdminNavbar;
