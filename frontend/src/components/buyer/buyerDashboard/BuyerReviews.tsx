import { useEffect, useState, useRef, useMemo, type FC, type MouseEvent } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import config from "../../../config";
import { RefreshCw, Star, ThumbsUp, ThumbsDown, ArrowLeft, ArrowRight } from "lucide-react";

interface Review {
  id: string;
  sparepart_id: string;

  sparepart: {
    id: string;
    brand: string;
    category: string;
    vehicle_type: string;
    image_url: string;
    buying_price: number;
    discount_percentage: number;
    is_available?: boolean;
    is_deleted?: boolean;
  };

  user_display_name: string;
  rating: number;
  comment: string;
  translated_comment?: string | null;
  translation_pending?: boolean;
  comment_language?: string;
  total_likes: number;
  total_dislikes: number;
  created_at: string;
}

interface ReviewReactionNotification {
  type: "review_reaction_notification";
  notification_id: string;
  review_id: string;
  reaction: "like" | "dislike";
  message: string;
  created_at?: string;
  timestamp?: string;
}

interface ErrorStateProps {
  onRetry: () => void;
}

const getProfileInitials = (displayName: string): string => {
  const name = displayName.trim();

  if (!name) {
    return "U";
  }

  const parts = name.split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  const firstInitial = parts[0].charAt(0).toUpperCase();
  const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();

  return `${firstInitial}${lastInitial}`;
};

const getProfileColor = (displayName: string): string => {
  const initials = getProfileInitials(displayName);
  const initial = initials.charAt(0);

  const colors: Record<string, string> = {
    A: "bg-red-500",
    B: "bg-orange-500",
    C: "bg-amber-500",
    D: "bg-yellow-500",
    E: "bg-lime-500",
    F: "bg-green-500",
    G: "bg-emerald-500",
    H: "bg-teal-500",
    I: "bg-cyan-500",
    J: "bg-sky-500",
    K: "bg-blue-500",
    L: "bg-indigo-500",
    M: "bg-violet-500",
    N: "bg-purple-500",
    O: "bg-fuchsia-500",
    P: "bg-pink-500",
    Q: "bg-rose-500",
    R: "bg-red-600",
    S: "bg-orange-600",
    T: "bg-yellow-600",
    U: "bg-green-600",
    V: "bg-teal-600",
    W: "bg-cyan-600",
    X: "bg-blue-600",
    Y: "bg-indigo-600",
    Z: "bg-purple-600",
  };

  return colors[initial] ?? "bg-gray-500";
};

const ProfileCircle = ({
  displayName,
}: {
  displayName: string;
}) => {
  const { t } = useTranslation();

  const initials = getProfileInitials(displayName);
  const color = getProfileColor(displayName);

  return (
    <div
      className={`
        flex
        h-10
        w-10
        shrink-0
        items-center
        justify-center
        rounded-full
        text-sm
        font-bold
        text-white
        ${color}
      `}
      aria-label={`${displayName} ${t("buyerReviews.profile")}`}
    >
      {initials}
    </div>
  );
};

const SkeletonCard: FC = () => (
  <div
    className="
      relative
      overflow-hidden
      rounded-xl
      border
      border-gray-200
      bg-white
      p-4
      animate-pulse
    "
  >
    <div className="mb-2 h-10 w-10 rounded-full bg-gray-200" />
    <div className="mb-2 h-3 w-2/5 rounded bg-gray-200" />
    <div className="mb-2 h-3 rounded bg-gray-200" />
    <div className="my-3 h-[120px] rounded-lg bg-gray-200" />
    <div className="mb-2 h-3 rounded bg-gray-200" />
    <div className="h-3 w-3/5 rounded bg-gray-200" />
  </div>
);

const ErrorState: FC<ErrorStateProps> = ({ onRetry }) => {
  const { t } = useTranslation();

  return (
    <div
      className="
        flex
        h-[60vh]
        flex-col
        items-center
        justify-center
        px-5
        text-center
      "
    >
      <h2 className="mb-2 text-2xl font-semibold text-gray-900">
        {t("buyerReviews.somethingWentWrong")}
      </h2>

      <p className="mb-5 max-w-[400px] text-[15px] text-gray-500">
        {t("buyerReviews.loadFailed")}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          inline-flex
          items-center
          gap-2
          rounded-lg
          bg-gray-900
          px-4
          py-2.5
          text-white
          transition
          hover:bg-gray-800
        "
      >
        <RefreshCw size={18} />
        {t("common.retry")}
      </button>
    </div>
  );
};

const EmptyState: FC = () => {
  const { t } = useTranslation();

  return (
    <div
      className="
        mt-[90px]
        py-10
        text-center
        text-base
        font-medium
        text-red-600
      "
    >
      {t("buyerReviews.noReviews")}
    </div>
  );
};

const BuyerReviews: FC = () => {
  const { authFetch, user, getAccessToken } = useAuth();
  const { t, i18n } = useTranslation();

  const location = useLocation();
  const navigate = useNavigate();

  const restoreState = location.state as {
    restoreScrollY?: number;
  } | null;

  const restoreScrollYRef = useRef<number | null>(
    typeof restoreState?.restoreScrollY === "number"
      ? restoreState.restoreScrollY
      : null
  );

  const isRestoringRef = useRef<boolean>(
    typeof restoreState?.restoreScrollY === "number"
  );

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [reactionNotifications, setReactionNotifications] =
    useState<ReviewReactionNotification[]>([]);

  const [seenReactionNotificationIds, setSeenReactionNotificationIds] =
    useState<string[]>([]);

  const [highlightedReviewId, setHighlightedReviewId] =
    useState<string | null>(null);

  const reviewsRef = useRef<Review[]>([]);

  const reviewCardRefs = useRef<Map<string, HTMLDivElement>>(
    new Map()
  );

  const highlightTimerRef = useRef<number | null>(null);

  const sparepartIds = useMemo(
    () =>
      Array.from(
        new Set(
          reviews
            .map((review) => review.sparepart_id)
            .filter(Boolean)
        )
      ).sort(),
    [reviews]
  );

  const loadReactionNotifications = (): void => {
    try {
      const storedNotifications: unknown = JSON.parse(
        localStorage.getItem("buyer_review_reaction_notifications") || "[]"
      );

      const storedSeenIds: unknown = JSON.parse(
        localStorage.getItem("buyer_seen_review_reaction_notifications") || "[]"
      );

      const notifications = Array.isArray(storedNotifications)
        ? storedNotifications.filter(
            (notification): notification is ReviewReactionNotification =>
              notification !== null &&
              typeof notification === "object" &&
              typeof notification.notification_id === "string" &&
              typeof notification.review_id === "string" &&
              (
                notification.reaction === "like" ||
                notification.reaction === "dislike"
              )
          )
        : [];

      const seenIds = Array.isArray(storedSeenIds)
        ? storedSeenIds.filter(
            (id): id is string => typeof id === "string"
          )
        : [];

      setReactionNotifications(notifications);
      setSeenReactionNotificationIds(seenIds);
    } catch {
      setReactionNotifications([]);
      setSeenReactionNotificationIds([]);
    }
  };

  const hasUnreadReaction = (reviewId: string): boolean => {
    return reactionNotifications.some(
      (notification) =>
        String(notification.review_id) === String(reviewId) &&
        !seenReactionNotificationIds.includes(
          notification.notification_id
        )
    );
  };

  const markIndividualReviewReactionsAsSeen = (
    reviewId: string
  ): void => {
    try {
      const storedNotifications: unknown = JSON.parse(
        localStorage.getItem("buyer_review_reaction_notifications") || "[]"
      );

      const storedSeenIds: unknown = JSON.parse(
        localStorage.getItem("buyer_seen_review_reaction_notifications") || "[]"
      );

      const notifications: ReviewReactionNotification[] =
        Array.isArray(storedNotifications)
          ? storedNotifications.filter(
              (notification): notification is ReviewReactionNotification =>
                notification !== null &&
                typeof notification === "object" &&
                typeof notification.notification_id === "string" &&
                typeof notification.review_id === "string"
            )
          : [];

      const existingSeenIds: string[] = Array.isArray(storedSeenIds)
        ? storedSeenIds.filter(
            (id): id is string => typeof id === "string"
          )
        : [];

      const matchingIds = notifications
        .filter(
          (notification) =>
            String(notification.review_id) === String(reviewId)
        )
        .map((notification) => notification.notification_id);

      if (!matchingIds.length) {
        return;
      }

      const updatedSeenIds = Array.from(
        new Set([...existingSeenIds, ...matchingIds])
      );

      localStorage.setItem(
        "buyer_seen_review_reaction_notifications",
        JSON.stringify(updatedSeenIds)
      );

      setSeenReactionNotificationIds(updatedSeenIds);

      window.dispatchEvent(
        new Event("buyer_review_reaction_notifications_updated")
      );
    } catch (err) {
      console.error(
        "Unable to mark review reactions as seen:",
        err
      );
    }
  };

  const handleReactionNotificationClick = (
    notification: ReviewReactionNotification
  ): void => {
    const review = reviews.find(
      (item) => item.id === notification.review_id
    );

    if (
      !review ||
      review.sparepart?.is_available === false ||
      review.sparepart?.is_deleted === true
    ) {
      return;
    }

    const card = reviewCardRefs.current.get(notification.review_id);

    if (!card) {
      return;
    }

    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }

    setHighlightedReviewId(notification.review_id);

    card.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedReviewId((current) =>
        current === notification.review_id ? null : current
      );

      highlightTimerRef.current = null;
    }, 2500);
  };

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

  const getDisplayName = (displayName?: string): string => {
    const name = displayName?.trim();

    if (!name || name.toLowerCase() === "user") {
      return t("buyerReviews.user");
    }

    return name;
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) {
      return "";
    }

    const date = new Date(dateString);

    return `${String(date.getDate()).padStart(2, "0")}/${String(
      date.getMonth() + 1
    ).padStart(2, "0")}/${date.getFullYear()}`;
  };

  const hasReviewsChanged = (newData: Review[]): boolean => {
    const previous = reviewsRef.current;

    if (previous.length !== newData.length) {
      return true;
    }

    const previousMap = new Map(
      previous.map((review) => [
        review.id,
        [
          review.created_at,
          review.comment,
          review.translated_comment,
          review.total_likes,
          review.total_dislikes,
          review.sparepart?.is_available,
          review.sparepart?.is_deleted,
        ],
      ])
    );

    for (const review of newData) {
      const previousReview = previousMap.get(review.id);

      if (
        !previousReview ||
        previousReview[0] !== review.created_at ||
        previousReview[1] !== review.comment ||
        previousReview[2] !== review.translated_comment ||
        previousReview[3] !== review.total_likes ||
        previousReview[4] !== review.total_dislikes ||
        previousReview[5] !== review.sparepart?.is_available ||
        previousReview[6] !== review.sparepart?.is_deleted
      ) {
        return true;
      }
    }

    return false;
  };

  const fetchReviews = async (
    isInitial: boolean = false
  ): Promise<void> => {
    if (!user) {
      if (isInitial) {
        setLoading(false);
      }

      return;
    }

    if (isInitial) {
      setLoading(true);
    }

    setError("");

    try {
      const requestedLanguage = i18n.language.split("-")[0];

      const language = ["en", "fr", "sw"].includes(
        requestedLanguage
      )
        ? requestedLanguage
        : "en";

      const res = await authFetch(
        `${config.API_BASE_URL}/buyer-reviews/?lang=${encodeURIComponent(language)}`
      );

      if (!res.ok) {
        throw new Error("Failed to fetch reviews");
      }

      const data: Review[] = await res.json();

      if (hasReviewsChanged(data)) {
        setReviews(data);
        reviewsRef.current = data;

        localStorage.setItem(
          "buyer_reviews_cache",
          JSON.stringify(data)
        );

        window.dispatchEvent(
          new Event("buyer_reviews_updated")
        );
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : t("buyerReviews.fetchFailed");

      setError(message);
    } finally {
      if (isInitial) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadReactionNotifications();

    const handleNotificationUpdate = (): void => {
      loadReactionNotifications();
    };

    const handleStorage = (event: StorageEvent): void => {
      if (
        event.key === "buyer_review_reaction_notifications" ||
        event.key === "buyer_seen_review_reaction_notifications"
      ) {
        loadReactionNotifications();
      }
    };

    window.addEventListener(
      "buyer_review_reaction_notifications_updated",
      handleNotificationUpdate
    );

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(
        "buyer_review_reaction_notifications_updated",
        handleNotificationUpdate
      );

      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    void fetchReviews(true);

    const interval = window.setInterval(() => {
      void fetchReviews(false);
    }, 30000);

    return () => window.clearInterval(interval);
  }, [user, i18n.language]);

  useEffect(() => {
    if (
      !user ||
      user.role !== "buyer" ||
      !sparepartIds.length
    ) {
      return;
    }

    let manuallyClosed = false;
    let reconnectDelay = 1000;

    const sockets = new Map<string, WebSocket>();
    const reconnectTimers = new Map<string, number>();

    const connect = async (
      sparepartId: string
    ): Promise<void> => {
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

        const socket = new WebSocket(
          `${wsBaseUrl}/ws/reviews/${sparepartId}/?token=${encodeURIComponent(token)}`
        );

        sockets.set(sparepartId, socket);

        socket.onopen = () => {
          reconnectDelay = 1000;
        };

        socket.onmessage = (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data);

            if (
              !data.review_id ||
              typeof data.total_likes !== "number" ||
              typeof data.total_dislikes !== "number"
            ) {
              return;
            }

            setReviews((currentReviews) => {
              const updatedReviews = currentReviews.map(
                (review) =>
                  review.id === data.review_id
                    ? {
                        ...review,
                        total_likes: data.total_likes,
                        total_dislikes: data.total_dislikes,
                      }
                    : review
              );

              reviewsRef.current = updatedReviews;

              localStorage.setItem(
                "buyer_reviews_cache",
                JSON.stringify(updatedReviews)
              );

              window.dispatchEvent(
                new Event("buyer_reviews_updated")
              );

              return updatedReviews;
            });
          } catch (err) {
            console.error(
              "Invalid review WebSocket message:",
              err
            );
          }
        };

        socket.onclose = (event) => {
          if (
            manuallyClosed ||
            event.code === 4401
          ) {
            return;
          }

          const timer = window.setTimeout(() => {
            reconnectTimers.delete(sparepartId);
            void connect(sparepartId);
          }, reconnectDelay);

          reconnectTimers.set(sparepartId, timer);

          reconnectDelay = Math.min(
            reconnectDelay * 2,
            30000
          );
        };

        socket.onerror = () => {
          socket.close();
        };
      } catch (err) {
        console.error(
          `Review WebSocket connection failed for ${sparepartId}:`,
          err
        );
      }
    };

    sparepartIds.forEach((sparepartId) => {
      void connect(sparepartId);
    });

    return () => {
      manuallyClosed = true;

      reconnectTimers.forEach((timer) => {
        window.clearTimeout(timer);
      });

      reconnectTimers.clear();

      sockets.forEach((socket) => {
        socket.close();
      });

      sockets.clear();
    };
  }, [user, sparepartIds, getAccessToken]);

  useEffect(() => {
    if (
      loading ||
      restoreScrollYRef.current === null
    ) {
      return;
    }

    const scrollY = restoreScrollYRef.current;

    isRestoringRef.current = true;

    let cancelled = false;

    const restoreScroll = (): void => {
      if (cancelled) {
        return;
      }

      window.scrollTo({
        top: scrollY,
        left: 0,
        behavior: "auto",
      });

      requestAnimationFrame(() => {
        if (cancelled) {
          return;
        }

        window.scrollTo({
          top: scrollY,
          left: 0,
          behavior: "auto",
        });

        requestAnimationFrame(() => {
          if (cancelled) {
            return;
          }

          window.scrollTo({
            top: scrollY,
            left: 0,
            behavior: "auto",
          });

          requestAnimationFrame(() => {
            if (cancelled) {
              return;
            }

            window.scrollTo({
              top: scrollY,
              left: 0,
              behavior: "auto",
            });

            isRestoringRef.current = false;
            restoreScrollYRef.current = null;
          });
        });
      });
    };

    const images = Array.from(document.images);

    const pendingImages = images.filter(
      (image) => !image.complete
    );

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
        image.addEventListener(
          "load",
          handleImageLoad,
          { once: true }
        );

        image.addEventListener(
          "error",
          handleImageLoad,
          { once: true }
        );
      });

      const fallbackTimer = window.setTimeout(() => {
        restoreScroll();
      }, 1500);

      return () => {
        cancelled = true;

        window.clearTimeout(fallbackTimer);

        pendingImages.forEach((image) => {
          image.removeEventListener(
            "load",
            handleImageLoad
          );

          image.removeEventListener(
            "error",
            handleImageLoad
          );
        });
      };
    }

    return () => {
      cancelled = true;
    };
  }, [loading]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleReviewClick = (
    event: MouseEvent<HTMLAnchorElement>,
    sparepartId: string
  ): void => {
    event.preventDefault();

    navigate(`/items/${sparepartId}`, {
      state: {
        from: location.pathname,
        restoreScrollY: window.scrollY,
      },
    });
  };

  const orderedReviews = [...reviews].sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );

  const unreadReactionNotifications = reactionNotifications
    .filter((notification) => {
      const review = reviews.find(
        (item) => item.id === notification.review_id
      );

      return (
        review !== undefined &&
        review.sparepart?.is_available !== false &&
        review.sparepart?.is_deleted !== true &&
        !seenReactionNotificationIds.includes(
          notification.notification_id
        )
      );
    })
    .sort((a, b) => {
      const dateA = new Date(
        a.created_at || a.timestamp || 0
      ).getTime();

      const dateB = new Date(
        b.created_at || b.timestamp || 0
      ).getTime();

      return dateB - dateA;
    });

  if (loading) {
    return (
      <div
        className="
          mx-auto
          mt-20
          flex
          max-w-[900px]
          flex-col
          gap-4
          rounded-2xl
          bg-white
          p-5
          shadow-[0_10px_30px_rgba(0,0,0,0.08)]
          max-[640px]:mt-16
          max-[640px]:p-4
        "
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState onRetry={() => fetchReviews(true)} />
    );
  }

  if (!reviews.length) {
    return <EmptyState />;
  }

  return (
    <div
      className="
        mx-auto
        mt-30
        mb-10
        flex
        max-w-[900px]
        flex-col
        gap-4
        rounded-2xl
        bg-white
        p-6
        shadow-[0_10px_30px_rgba(0,0,0,0.08)]
        max-[768px]:mx-4
        max-[768px]:mt-16
        max-[768px]:p-5
        max-[480px]:mt-[140px]
        max-[480px]:p-4
      "
    >
      <div>
        <Link
          to="/"
          className="mb-10 mt-[-20px] inline-flex items-center justify-start rounded-md p-2 text-[rgb(0,64,128)] transition-colors hover:bg-[#eaf2f8]"
        >
          <ArrowLeft size={30} />
        </Link>
      </div>

      {unreadReactionNotifications.length > 0 && (
        <div
          className="
            rounded-xl
            border
            border-red-100
            bg-red-50
            p-4
          "
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />

            <h2 className="text-sm font-bold text-gray-800">
              You have new reactions to your comments
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            {unreadReactionNotifications.map((notification) => {
              const review = reviews.find(
                (item) => item.id === notification.review_id
              );

              if (!review) {
                return null;
              }

              return (
                <div
                  key={notification.notification_id}
                  className="
                    flex
                    items-center
                    justify-between
                    gap-3
                    rounded-lg
                    border
                    border-gray-100
                    bg-white
                    p-3
                  "
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-full
                        ${
                          notification.reaction === "like"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-red-50 text-red-600"
                        }
                      `}
                    >
                      {notification.reaction === "like" ? (
                        <ThumbsUp size={18} />
                      ) : (
                        <ThumbsDown size={18} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800">
                        {notification.reaction === "like"
                          ? "Someone liked your comment."
                          : "Someone disliked your comment."}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {review.sparepart?.brand}{" "}
                        {translateCategory(review.sparepart?.category || "")}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleReactionNotificationClick(notification)
                    }
                    className="
                      inline-flex
                      shrink-0
                      items-center
                      gap-1
                      rounded-lg
                      px-2
                      py-2
                      text-sm
                      font-semibold
                      cursor-pointer
                      text-[#004080]
                      transition
                      hover:bg-blue-50
                    "
                  >
                    View
                    <ArrowRight size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="text-[15px] font-medium text-gray-700">
        <strong>{t("buyerReviews.totalReviews")}:</strong>{" "}
        {reviews.length}
      </div>

      {orderedReviews.map((review) => {
        const isAvailable =
          review.sparepart?.is_available !== false &&
          review.sparepart?.is_deleted !== true;

        const hasUnread =
          isAvailable && hasUnreadReaction(review.id);

        const isHighlighted =
          highlightedReviewId === review.id;

        const reviewContent = (
          <div
            ref={(element) => {
              if (element) {
                reviewCardRefs.current.set(review.id, element);
              } else {
                reviewCardRefs.current.delete(review.id);
              }
            }}
            id={`review-card-${review.id}`}
            style={{ scrollMarginTop: "120px" }}
            className={`
              relative
              rounded-xl
              border
              p-4
              transition-all
              duration-300
              ${
                isHighlighted
                  ? "border-blue-500 bg-blue-50 shadow-lg ring-2 ring-blue-300"
                  : "border-gray-200 bg-white"
              }
              ${
                isAvailable
                  ? "hover:-translate-y-[1px] hover:shadow-md"
                  : ""
              }
            `}
          >
            {hasUnread && (
              <span
                className="
                  absolute
                  right-3
                  top-3
                  z-10
                  h-3
                  w-3
                  rounded-full
                  bg-red-600
                  ring-2
                  ring-white
                "
                aria-label="Unread reaction"
                title="Unread reaction"
              />
            )}

            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <ProfileCircle
                  displayName={
                    review.user_display_name?.trim() ||
                    t("buyerReviews.user")
                  }
                />

                <div className="min-w-0">
                  <span
                    className="
                      block
                      truncate
                      text-[15px]
                      font-semibold
                      text-[#004080]
                    "
                  >
                    {getDisplayName(review.user_display_name)}
                  </span>

                  <span className="text-sm text-gray-600">
                    {formatDate(review.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {review.sparepart && (
              <div className="my-3">
                {review.sparepart.image_url && (
                  <div
                    className={`
                      relative
                      w-fit
                      overflow-hidden
                      rounded-lg
                      bg-gray-50
                      ${
                        !isAvailable
                          ? "opacity-70"
                          : ""
                      }
                    `}
                  >
                    <img
                      src={review.sparepart.image_url}
                      alt={`${review.sparepart.brand} ${t(
                        "buyerReviews.sparePart"
                      )}`}
                      className={`
                        max-h-[120px]
                        max-w-[120px]
                        object-contain
                        ${
                          !isAvailable
                            ? "grayscale"
                            : ""
                        }
                      `}
                    />

                    {!isAvailable && (
                      <span
                        className="
                          absolute
                          inset-0
                          flex
                          items-center
                          justify-center
                          bg-black/50
                          px-1
                          text-center
                          text-xs
                          font-bold
                          text-white
                        "
                      >
                        {t("buyerOrders.outOfStock")}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3 mb-3">
                  <p
                    className={`
                      text-base
                      font-bold
                      ${
                        isAvailable
                          ? "text-[#004080]"
                          : "text-gray-500"
                      }
                    `}
                  >
                    {review.sparepart.brand}{" "}
                    {translateCategory(review.sparepart.category)}{" "}
                    {t("common.for")}{" "}
                    {translateCategory(review.sparepart.vehicle_type)}
                  </p>

                  <p
                    className={`
                      mt-1
                      text-lg
                      font-semibold
                      ${
                        isAvailable
                          ? "text-red-600"
                          : "text-gray-500"
                      }
                    `}
                  >
                    KES{" "}
                    {review.sparepart.buying_price.toLocaleString()}

                    {review.sparepart.discount_percentage > 0 && (
                      <span className="ml-[5px] text-sm text-gray-500">
                        (-
                        {review.sparepart.discount_percentage.toFixed(0)}
                        %)
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )}

            {!isAvailable && (
              <span
                className="
                  mb-3
                  inline-block
                  rounded-md
                  bg-gray-100
                  px-2
                  py-1
                  text-xs
                  font-semibold
                  text-gray-600
                "
              >
                {t("buyerOrders.outOfStock")}
              </span>
            )}

            <div className="mb-2 flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  size={18}
                  className={
                    index < review.rating
                      ? "fill-yellow-400 stroke-yellow-400"
                      : "fill-none stroke-gray-300"
                  }
                />
              ))}

              <span className="ml-1 text-sm text-gray-500">
                ({review.rating})
              </span>
            </div>

            {(review.translated_comment || review.comment) && (
              <p className="mb-3 text-[15px] leading-6 text-gray-700">
                {review.translated_comment || review.comment}
              </p>
            )}

            <div className="flex gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <ThumbsUp size={18} />
                {review.total_likes}
              </span>

              <span className="flex items-center gap-1">
                <ThumbsDown size={18} />
                {review.total_dislikes}
              </span>
            </div>
          </div>
        );

        return isAvailable ? (
          <Link
            key={review.id}
            to={`/items/${review.sparepart_id}`}
            onClick={(event) => {
              markIndividualReviewReactionsAsSeen(review.id);
              handleReviewClick(event, review.sparepart_id);
            }}
            className="text-inherit no-underline"
          >
            {reviewContent}
          </Link>
        ) : (
          <div key={review.id}>
            {reviewContent}
          </div>
        );
      })}
    </div>
  );
};

export default BuyerReviews;
