import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { createPortal } from "react-dom";
import { useLocation, useNavigate, Link, NavLink } from "react-router-dom";
import { ShoppingCart, Menu, Home, User, Package, MapPin, MessageSquare, Search, ChevronDown } from "lucide-react";

import { useCart } from "../../../contexts/CartContext";
import { useAuth } from "../../../contexts/AuthContext";
import config from "../../../config";
import LanguageSelector from "./LanguageSelector";
import "../../../styles/buyer/buyerNavbar.css";

interface SelectedCategory {
  tyres: string;
  rims: string;
  batteries: string;
  filters: string;
}

interface Category {
  label: string;
  path: keyof SelectedCategory;
}

interface Order {
  id: string;
  status: string;
}

interface ReviewReactionNotification {
  type: "review_reaction_notification";
  notification_id: string;
  review_id: string;
  reaction: "like" | "dislike";
  message: string;
}

interface GroupedOrders {
  [key: string]: Order[];
}

interface SeenOrderIds {
  pending: string[];
  shipped: string[];
  delivered: string[];
  cancelled: string[];
  [key: string]: string[];
}

const BuyerNavbar = () => {
  const { t } = useTranslation();
  const { user, logout, getAccessToken } = useAuth();
  const { itemCount } = useCart();

  const navigate = useNavigate();
  const location = useLocation();

  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [ordersCount, setOrdersCount] = useState<number>(0);
  const [reactionNotificationsCount, setReactionNotificationsCount] =
    useState<number>(0);

  const [openDropdown, setOpenDropdown] =
    useState<keyof SelectedCategory | null>(null);

  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  });

  const [menuWidth, setMenuWidth] = useState<number>(150);

  const [selectedCategory, setSelectedCategory] =
    useState<SelectedCategory>({
      tyres: "",
      rims: "",
      batteries: "",
      filters: "",
    });

  const categories: Category[] = [
    { label: "tyres", path: "tyres" },
    { label: "rims", path: "rims" },
    { label: "batteries", path: "batteries" },
    { label: "filters", path: "filters" },
  ];

  const calculateNotifications = (): void => {
    try {
      const seenOrderIds: Partial<SeenOrderIds> = JSON.parse(
        localStorage.getItem("buyer_seen_order_ids") || "{}"
      );

      const orders: Order[] = JSON.parse(
        localStorage.getItem("buyer_orders_cache") || "[]"
      );

      const activeTab = localStorage.getItem(
        "buyer_active_orders_tab"
      );

      const groupedOrders = orders.reduce<GroupedOrders>(
        (acc, order) => {
          const status = order.status.toLowerCase();

          if (!acc[status]) {
            acc[status] = [];
          }

          acc[status].push(order);

          return acc;
        },
        {}
      );

      const tabsToCount = ["shipped", "delivered"];
      let total = 0;

      tabsToCount.forEach((tab) => {
        if (activeTab === tab) {
          return;
        }

        const allOrders = groupedOrders[tab] || [];
        const seenIds = new Set(seenOrderIds[tab] || []);

        total += allOrders.filter(
          (order) => !seenIds.has(order.id)
        ).length;
      });

      setOrdersCount(total);
    } catch (err) {
      console.error("Failed to calculate order notifications:", err);
    }
  };

  const markPendingAsSeen = (): void => {
    try {
      const orders: Order[] = JSON.parse(
        localStorage.getItem("buyer_orders_cache") || "[]"
      );

      const groupedOrders = orders.reduce<GroupedOrders>(
        (acc, order) => {
          const status = order.status.toLowerCase();

          if (!acc[status]) {
            acc[status] = [];
          }

          acc[status].push(order);

          return acc;
        },
        {}
      );

      const seenOrderIds: SeenOrderIds = JSON.parse(
        localStorage.getItem("buyer_seen_order_ids") ||
          JSON.stringify({
            pending: [],
            shipped: [],
            delivered: [],
            cancelled: [],
          })
      );

      seenOrderIds.pending = (groupedOrders.pending || []).map(
        (order) => order.id
      );

      localStorage.setItem(
        "buyer_seen_order_ids",
        JSON.stringify(seenOrderIds)
      );

      calculateNotifications();
    } catch (err) {
      console.error("Failed to mark pending orders as seen:", err);
    }
  };

  const calculateReviewNotifications = (): void => {
    try {
      const notifications: ReviewReactionNotification[] = JSON.parse(
        localStorage.getItem("buyer_review_reaction_notifications") || "[]"
      );

      const seen: string[] = JSON.parse(
        localStorage.getItem("buyer_seen_review_reaction_notifications") || "[]"
      );

      const seenSet = new Set(seen);

      const unseen = notifications.filter(
        (notification) =>
          !seenSet.has(notification.notification_id)
      ).length;

      setReactionNotificationsCount(unseen);
    } catch (err) {
      console.error("Failed to calculate review notifications:", err);
    }
  };

  useEffect(() => {
    const pathSegment = location.pathname.slice(1);

    if (!pathSegment) {
      setSelectedCategory({
        tyres: "",
        rims: "",
        batteries: "",
        filters: "",
      });
      return;
    }

    const parts = pathSegment.split("-");

    if (parts.length !== 2) return;

    const category = parts[1] as keyof SelectedCategory;

    setSelectedCategory((prev) => {
      const updated = {} as SelectedCategory;

      (Object.keys(prev) as (keyof SelectedCategory)[]).forEach(
        (key) => {
          updated[key] = key === category ? pathSegment : "";
        }
      );

      return updated;
    });
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = () => {
      setOpenDropdown(null);
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const handleCategorySelect = (
    value: string,
    path: keyof SelectedCategory
  ): void => {
    navigate(`/${value}`);

    setSelectedCategory((prev) => {
      const updated = {} as SelectedCategory;

      (Object.keys(prev) as (keyof SelectedCategory)[]).forEach(
        (key) => {
          updated[key] = key === path ? value : "";
        }
      );

      return updated;
    });

    setOpenDropdown(null);
  };

  useEffect(() => {
    if (!user) {
      setOrdersCount(0);
      setReactionNotificationsCount(0);
      return;
    }

    calculateNotifications();
    calculateReviewNotifications();

    const handleOrdersUpdated = (): void => {
      calculateNotifications();
    };

    const handleActiveTabUpdated = (): void => {
      calculateNotifications();
    };

    const handleOrderStorageChange = (
      e: StorageEvent
    ): void => {
      if (
        e.key === "buyer_orders_cache" ||
        e.key === "buyer_seen_order_ids" ||
        e.key === "buyer_active_orders_tab"
      ) {
        calculateNotifications();
      }
    };

    const handleReviewNotificationsUpdated = (): void => {
      calculateReviewNotifications();
    };

    const handleReviewStorageChange = (
      e: StorageEvent
    ): void => {
      if (
        e.key === "buyer_review_reaction_notifications" ||
        e.key === "buyer_seen_review_reaction_notifications"
      ) {
        calculateReviewNotifications();
      }
    };

    window.addEventListener(
      "ordersUpdated",
      handleOrdersUpdated
    );

    window.addEventListener(
      "buyerActiveOrdersTabUpdated",
      handleActiveTabUpdated
    );

    window.addEventListener(
      "storage",
      handleOrderStorageChange
    );

    window.addEventListener(
      "buyer_review_reaction_notifications_updated",
      handleReviewNotificationsUpdated
    );

    window.addEventListener(
      "storage",
      handleReviewStorageChange
    );

    return () => {
      window.removeEventListener(
        "ordersUpdated",
        handleOrdersUpdated
      );

      window.removeEventListener(
        "buyerActiveOrdersTabUpdated",
        handleActiveTabUpdated
      );

      window.removeEventListener(
        "storage",
        handleOrderStorageChange
      );

      window.removeEventListener(
        "buyer_review_reaction_notifications_updated",
        handleReviewNotificationsUpdated
      );

      window.removeEventListener(
        "storage",
        handleReviewStorageChange
      );
    };
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== "buyer") {
      return;
    }

    let manuallyClosed = false;
    let reconnectTimer: number | null = null;
    let reconnectDelay = 1000;
    let socket: WebSocket | null = null;

    const connect = async (): Promise<void> => {
      if (manuallyClosed) {
        return;
      }

      try {
        const token = await getAccessToken();

        if (!token || manuallyClosed) {
          return;
        }

        const wsBaseUrl = config.API_BASE_URL
          .replace(/^http/, "ws")
          .replace(/\/+$/, "");

        const currentSocket = new WebSocket(
          `${wsBaseUrl}/ws/buyer/?token=${encodeURIComponent(token)}`
        );

        socket = currentSocket;

        currentSocket.onopen = () => {
          reconnectDelay = 1000;
        };

        currentSocket.onmessage = (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data);

            if (
              (data.type === "order_status_updated" ||
                data.event === "order_status_updated") &&
              data.order_id &&
              data.status
            ) {
              const orderId = String(data.order_id);
              const newStatus = String(data.status).toLowerCase();

              const orders: Order[] = JSON.parse(
                localStorage.getItem("buyer_orders_cache") || "[]"
              );

              const updatedOrders = orders.map((order) =>
                order.id === orderId
                  ? {
                      ...order,
                      status: newStatus,
                    }
                  : order
              );

              localStorage.setItem(
                "buyer_orders_cache",
                JSON.stringify(updatedOrders)
              );

              if (
                newStatus === "shipped" ||
                newStatus === "delivered"
              ) {
                const activeTab = localStorage.getItem(
                  "buyer_active_orders_tab"
                );

                if (activeTab === newStatus) {
                  const savedSeen: Partial<SeenOrderIds> = JSON.parse(
                    localStorage.getItem("buyer_seen_order_ids") || "{}"
                  );

                  const seenIds = new Set(
                    savedSeen[newStatus] || []
                  );

                  seenIds.add(orderId);

                  const updatedSeen: SeenOrderIds = {
                    pending: savedSeen.pending || [],
                    shipped: savedSeen.shipped || [],
                    delivered: savedSeen.delivered || [],
                    cancelled: savedSeen.cancelled || [],
                    ...savedSeen,
                    [newStatus]: Array.from(seenIds),
                  };

                  localStorage.setItem(
                    "buyer_seen_order_ids",
                    JSON.stringify(updatedSeen)
                  );
                }
              }

              window.dispatchEvent(new Event("ordersUpdated"));

              calculateNotifications();
            }

            if (
              data.type === "review_reaction_notification" &&
              data.notification_id &&
              data.review_id &&
              ["like", "dislike"].includes(data.reaction)
            ) {
              const notifications: ReviewReactionNotification[] =
                JSON.parse(
                  localStorage.getItem(
                    "buyer_review_reaction_notifications"
                  ) || "[]"
                );

              const alreadyExists = notifications.some(
                (notification) =>
                  notification.notification_id === data.notification_id
              );

              if (!alreadyExists) {
                const notification: ReviewReactionNotification = {
                  type: "review_reaction_notification",
                  notification_id: data.notification_id,
                  review_id: data.review_id,
                  reaction: data.reaction,
                  message:
                    data.message ||
                    "Someone reacted to your comment.",
                };

                notifications.push(notification);

                localStorage.setItem(
                  "buyer_review_reaction_notifications",
                  JSON.stringify(notifications)
                );

                window.dispatchEvent(
                  new Event(
                    "buyer_review_reaction_notifications_updated"
                  )
                );

                calculateReviewNotifications();
              }
            }
          } catch (err) {
            console.error(
              "Invalid buyer WebSocket message:",
              err
            );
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
            reconnectTimer = null;
            void connect();
          }, reconnectDelay);

          reconnectDelay = Math.min(
            reconnectDelay * 2,
            30000
          );
        };

        currentSocket.onerror = () => {
          currentSocket.close();
        };
      } catch (err) {
        console.error("Buyer WebSocket connection failed:", err);

        if (!manuallyClosed) {
          reconnectTimer = window.setTimeout(() => {
            reconnectTimer = null;
            void connect();
          }, reconnectDelay);

          reconnectDelay = Math.min(
            reconnectDelay * 2,
            30000
          );
        }
      }
    };

    void connect();

    return () => {
      manuallyClosed = true;

      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }

      socket?.close();
    };
  }, [user, getAccessToken]);

  return (
    <nav className={`buyer-navbar ${user ? "logged-in" : "logged-out"}`}>
      <div className="logo">
        <img
          src="/logo.png"   //"https://i.imgur.com/wVCDyd7.png"
          alt="Torque Titan logo"
        />
      </div>

      <div className="dashboard-dropdown">
        <button
          className="dashboard-button"
          onClick={() => setShowDropdown(!showDropdown)}
          title={t("buyerNavbar.dashboard")}
          aria-label={t("buyerNavbar.dashboard")}
        >
          <Menu />
        </button>

        {showDropdown && (
          <div className="dropdown-menu">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive ? "tab active-tab" : "tab"
              }
            >
              <Home size={18} />
              {t("buyerNavbar.home")}
            </NavLink>

            <NavLink
              to="/orders"
              className={({ isActive }) =>
                isActive
                  ? "tab active-tab orders-tab"
                  : "tab orders-tab"
              }
              onClick={markPendingAsSeen}
            >
              <div className="orders-icon-wrapper">
                <Package size={20} />
                {ordersCount > 0 && (
                  <span className="notification-badge">
                    {ordersCount}
                  </span>
                )}
              </div>
              {t("buyerNavbar.myOrders")}
            </NavLink>

            <NavLink
              to="/address"
              className={({ isActive }) =>
                isActive ? "tab active-tab" : "tab"
              }
            >
              <MapPin size={18} />
              {t("buyerNavbar.addressBook")}
            </NavLink>

            <NavLink
              to="/account-management"
              className={({ isActive }) =>
                isActive ? "tab active-tab" : "tab"
              }
            >
              <User size={18} />
              {t("buyerNavbar.accountManagement")}
            </NavLink>

            <NavLink
              to="/buyer-reviews"
              className={({ isActive }) =>
                isActive ? "tab active-tab" : "tab"
              }
            >
              <div className="reviews-icon-wrapper">
                <MessageSquare size={18} />
                {reactionNotificationsCount > 0 && (
                  <span className="notification-badge">
                    {reactionNotificationsCount > 9
                      ? "9+"
                      : reactionNotificationsCount}
                  </span>
                )}
              </div>
              {t("buyerNavbar.myReviews")}
            </NavLink>

            {user && (
              <button
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Logout
              </button>
            )}
          </div>
        )}
      </div>

      <div className="categories-wrapper">
        <div className="categories">
          {categories.map(({ label, path }) => (
            <div key={path} className="category-dropdown">
              <button
                type="button"
                className="category-button"
                onClick={(e) => {
                  e.stopPropagation();

                  if (openDropdown === path) {
                    setOpenDropdown(null);
                    return;
                  }

                  const rect =
                    e.currentTarget.getBoundingClientRect();

                  setMenuPosition({
                    top: rect.bottom + window.scrollY + 4,
                    left: rect.left + window.scrollX,
                  });

                  setMenuWidth(rect.width);
                  setOpenDropdown(path);
                }}
              >
                {selectedCategory[path]
                  ? selectedCategory[path]
                      .split("-")
                      .map((part) => t(`categories.${part}`))
                      .join(" ")
                      .toUpperCase()
                  : t(`categories.${label}`).toUpperCase()}

                <ChevronDown
                  size={18}
                  className={
                    openDropdown === path
                      ? "dropdown-arrow open"
                      : "dropdown-arrow"
                  }
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {openDropdown &&
        createPortal(
          <div
            className="category-menu"
            style={{
              position: "absolute",
              top: menuPosition.top,
              left: menuPosition.left,
              width: menuWidth,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {["sedan", "suv", "truck", "bus"].map((type) => (
              <button
                key={type}
                type="button"
                className="category-option"
                onClick={() =>
                  handleCategorySelect(
                    `${type}-${openDropdown}`,
                    openDropdown
                  )
                }
              >
                {t(`categories.${type}`).toUpperCase()}{" "}
                {t(`categories.${openDropdown}`).toUpperCase()}
              </button>
            ))}
          </div>,
          document.body
        )}

      <div className="navbar-smart-search">
        <button
          className="navbar-search-icon"
          title={t("buyerNavbar.search")}
          aria-label={t("buyerNavbar.search")}
          onClick={() => navigate("/search")}
        >
          <Search />
        </button>
      </div>

      <div className="right-section">
        <Link to="/cart" className="cart" aria-label={t("buyerNavbar.cart")}>
          <ShoppingCart />
          <span className="cart-count">{itemCount}</span>
        </Link>

        {!user && (
          <Link to="/login" className="login">
            {t("buyerNavbar.login")}
          </Link>
        )}

        {!user && (
          <Link to="/register" className="register">
            {t("buyerNavbar.register")}
          </Link>
        )}

        <LanguageSelector />
      </div>
    </nav>
  );
};

export default BuyerNavbar;
