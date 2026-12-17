import { useEffect, useState, useRef, type FC, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../contexts/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import config from "../../../config";
import { RefreshCw, Star, ThumbsUp, ThumbsDown, BarChart3, ArrowLeft } from "lucide-react";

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
  sparepart_image?: string;
  user_display_name: string;
  user_email: string;
  rating: number;
  comment: string;
  total_likes: number;
  total_dislikes: number;
  created_at: string;
}

interface ReviewNotification {
  event_id: string;
  review_id: string;
  created_at: string;
}

interface ReviewAnalyticsBrand {
  brand: string;
  average_rating: number;
  total_reviews: number;
}

interface ReviewAnalyticsGroup {
  vehicle_type: string;
  category: string;
  brands: ReviewAnalyticsBrand[];
}

interface ErrorStateProps {
  onRetry: () => void;
}

const SkeletonCard: FC = () => (
  <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-4 animate-pulse">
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
    <div className="flex h-[60vh] flex-col items-center justify-center px-5 text-center">
      <h2 className="mb-2 text-2xl font-semibold text-gray-900">
        {t("adminReviews.somethingWentWrong")}
      </h2>
      <p className="mb-5 max-w-[400px] text-[15px] text-gray-500">
        {t("adminReviews.unableToLoadReviews")}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-white transition hover:bg-gray-800"
      >
        <RefreshCw size={18} />
        {t("adminReviews.retry")}
      </button>
    </div>
  );
};

const EmptyState: FC = () => {
  const { t } = useTranslation();

  return (
    <div className="mt-[90px] py-10 text-center text-base font-medium text-red-600">
      {t("adminReviews.noReviews")}
    </div>
  );
};

const AdminReviews: FC = () => {
  const { t } = useTranslation();
  const { authFetch, user } = useAuth();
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

  const [showAnalytics, setShowAnalytics] = useState<boolean>(false);
  const [analytics, setAnalytics] = useState<ReviewAnalyticsGroup[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState<boolean>(false);
  const [analyticsError, setAnalyticsError] = useState<string>("");

  const [selectedVehicleType, setSelectedVehicleType] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const reviewsRef = useRef<Review[]>([]);

  const [reviewNotifications, setReviewNotifications] = useState<ReviewNotification[]>([]);
  const [seenReviewNotificationIds, setSeenReviewNotificationIds] = useState<string[]>([]);

  const loadReviewNotifications = (): void => {
    try {
      const notifications: ReviewNotification[] = JSON.parse(
        localStorage.getItem("admin_review_notifications") || "[]"
      );

      const seenIds: string[] = JSON.parse(
        localStorage.getItem("admin_seen_review_notification_ids") || "[]"
      );

      setReviewNotifications(Array.isArray(notifications) ? notifications : []);
      setSeenReviewNotificationIds(Array.isArray(seenIds) ? seenIds : []);
    } catch {
      setReviewNotifications([]);
      setSeenReviewNotificationIds([]);
    }
  };

  const hasUnreadReview = (reviewId: string): boolean => {
    const seenSet = new Set(seenReviewNotificationIds);

    return reviewNotifications.some(
      (notification) =>
        notification.review_id === reviewId &&
        !seenSet.has(notification.event_id)
    );
  };

  const markIndividualReviewAsSeen = (reviewId: string): void => {
    try {
      // Read the latest values to avoid using stale React state.
      const notifications: ReviewNotification[] = JSON.parse(
        localStorage.getItem("admin_review_notifications") || "[]"
      );

      const currentSeenIds: string[] = JSON.parse(
        localStorage.getItem("admin_seen_review_notification_ids") || "[]"
      );

      const matchingIds = notifications
        .filter((notification) => notification.review_id === reviewId)
        .map((notification) => notification.event_id);

      if (matchingIds.length === 0) {
        return;
      }

      const updatedSeenIds = Array.from(
        new Set([...currentSeenIds, ...matchingIds])
      );

      // Persist first so the navbar calculates the correct count.
      localStorage.setItem(
        "admin_seen_review_notification_ids",
        JSON.stringify(updatedSeenIds)
      );

      setSeenReviewNotificationIds(updatedSeenIds);

      // Notify the navbar in the same browser tab.
      window.dispatchEvent(
        new Event("admin_review_notifications_updated")
      );
    } catch (error) {
      console.error("Unable to mark review notification as seen:", error);
    }
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return "";

    const date = new Date(dateString);

    return `${String(date.getDate()).padStart(2, "0")}/${String(
      date.getMonth() + 1
    ).padStart(2, "0")}/${date.getFullYear()}`;
  };

  const capitalize = (value: string): string => {
    return value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase());
  };

  const translateAnalyticsValue = (value: string): string => {
    const normalizedValue = value
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "_");

    return t(`adminReviews.values.${normalizedValue}`, {
      defaultValue: capitalize(value),
    });
  };

  const getProfileInitials = (displayName: string): string => {
    const name = displayName.trim();

    if (!name) return "U";

    const parts = name.split(/\s+/).filter(Boolean);

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return `${parts[0].charAt(0).toUpperCase()}${parts[
      parts.length - 1
    ].charAt(0).toUpperCase()}`;
  };

  const getProfileColor = (displayName: string): string => {
    const initial = getProfileInitials(displayName).charAt(0);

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

  const ProfileCircle = ({ displayName }: { displayName: string }) => {
    const initials = getProfileInitials(displayName);
    const color = getProfileColor(displayName);

    return (
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${color}`}
        aria-label={t("adminReviews.profileLabel", { name: displayName })}
      >
        {initials}
      </div>
    );
  };

  const isSparePartAvailable = (review: Review): boolean => {
    return (
      review.sparepart?.is_available !== false &&
      review.sparepart?.is_deleted !== true
    );
  };

  const hasReviewsChanged = (newData: Review[]): boolean => {
    const previous = reviewsRef.current;

    if (previous.length !== newData.length) return true;

    const previousMap = new Map(
      previous.map((review) => [
        review.id,
        {
          created_at: review.created_at,
          rating: review.rating,
          comment: review.comment,
          total_likes: review.total_likes,
          total_dislikes: review.total_dislikes,
          sparepart_available: review.sparepart?.is_available,
          sparepart_deleted: review.sparepart?.is_deleted,
          sparepart_image: review.sparepart?.image_url,
          sparepart_brand: review.sparepart?.brand,
          sparepart_category: review.sparepart?.category,
          sparepart_vehicle_type: review.sparepart?.vehicle_type,
          sparepart_buying_price: review.sparepart?.buying_price,
          sparepart_discount: review.sparepart?.discount_percentage,
        },
      ])
    );

    for (const review of newData) {
      const previousReview = previousMap.get(review.id);

      if (
        !previousReview ||
        previousReview.created_at !== review.created_at ||
        previousReview.rating !== review.rating ||
        previousReview.comment !== review.comment ||
        previousReview.total_likes !== review.total_likes ||
        previousReview.total_dislikes !== review.total_dislikes ||
        previousReview.sparepart_available !== review.sparepart?.is_available ||
        previousReview.sparepart_deleted !== review.sparepart?.is_deleted ||
        previousReview.sparepart_image !== review.sparepart?.image_url ||
        previousReview.sparepart_brand !== review.sparepart?.brand ||
        previousReview.sparepart_category !== review.sparepart?.category ||
        previousReview.sparepart_vehicle_type !== review.sparepart?.vehicle_type ||
        previousReview.sparepart_buying_price !== review.sparepart?.buying_price ||
        previousReview.sparepart_discount !== review.sparepart?.discount_percentage
      ) {
        return true;
      }
    }

    return false;
  };

  const fetchReviews = async (isInitial: boolean = false): Promise<void> => {
    if (!user) {
      if (isInitial) setLoading(false);
      return;
    }

    if (isInitial) setLoading(true);

    setError("");

    try {
      const res = await authFetch(`${config.API_BASE_URL}/admin/reviews/`);

      if (!res.ok) {
        throw new Error(t("adminReviews.fetchReviewsFailed"));
      }

      const data: Review[] = await res.json();

      if (hasReviewsChanged(data)) {
        reviewsRef.current = data;
        setReviews(data);

        localStorage.setItem("admin_reviews_cache", JSON.stringify(data));
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t("adminReviews.fetchReviewsFailed");

      setError(message);
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  const fetchAnalytics = async (): Promise<void> => {
    if (!user) return;

    setAnalyticsLoading(true);
    setAnalyticsError("");

    try {
      const res = await authFetch(
        `${config.API_BASE_URL}/admin/reviews-analytics/`
      );

      if (!res.ok) {
        throw new Error(t("adminReviews.fetchAnalyticsFailed"));
      }

      const data: ReviewAnalyticsGroup[] = await res.json();
      setAnalytics(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t("adminReviews.fetchAnalyticsFailed");

      setAnalyticsError(message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    loadReviewNotifications();

    const handleNotificationUpdate = (): void => {
      loadReviewNotifications();
    };

    window.addEventListener(
      "admin_review_notifications_updated",
      handleNotificationUpdate
    );

    window.addEventListener("storage", handleNotificationUpdate);

    return () => {
      window.removeEventListener(
        "admin_review_notifications_updated",
        handleNotificationUpdate
      );

      window.removeEventListener("storage", handleNotificationUpdate);
    };
  }, []);

  useEffect(() => {
    void fetchReviews(true);
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const handleNewReview = (): void => {
      void fetchReviews(false);

      if (showAnalytics) {
        void fetchAnalytics();
      }
    };

    window.addEventListener("admin_reviews_updated", handleNewReview);

    return () => {
      window.removeEventListener("admin_reviews_updated", handleNewReview);
    };
  }, [user, showAnalytics]);

  useEffect(() => {
    if (showAnalytics) {
      void fetchAnalytics();
    }
  }, [showAnalytics]);

  useEffect(() => {
    if (!showAnalytics) {
      setSelectedVehicleType(null);
      setSelectedCategory(null);
    }
  }, [showAnalytics]);

  useEffect(() => {
    if (loading || restoreScrollYRef.current === null) return;

    const scrollY = restoreScrollYRef.current;

    isRestoringRef.current = true;

    let cancelled = false;

    const restoreScroll = (): void => {
      if (cancelled) return;

      window.scrollTo({
        top: scrollY,
        left: 0,
        behavior: "auto",
      });

      requestAnimationFrame(() => {
        if (cancelled) return;

        window.scrollTo({
          top: scrollY,
          left: 0,
          behavior: "auto",
        });

        requestAnimationFrame(() => {
          if (cancelled) return;

          window.scrollTo({
            top: scrollY,
            left: 0,
            behavior: "auto",
          });

          requestAnimationFrame(() => {
            if (cancelled) return;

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
    const pendingImages = images.filter((image) => !image.complete);

    if (pendingImages.length === 0) {
      restoreScroll();
    } else {
      let remaining = pendingImages.length;

      const handleImageLoad = (): void => {
        remaining -= 1;

        if (remaining <= 0) restoreScroll();
      };

      pendingImages.forEach((image) => {
        image.addEventListener("load", handleImageLoad, { once: true });
        image.addEventListener("error", handleImageLoad, { once: true });
      });

      const fallbackTimer = window.setTimeout(restoreScroll, 1500);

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
  }, [loading]);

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

  const getRatingWidth = (rating: number): number => {
    return Math.min(Math.max((rating / 5) * 100, 0), 100);
  };

  const vehicleTypes = Array.from(
    new Set(analytics.map((group) => group.vehicle_type))
  );

  const vehicleCategories = selectedVehicleType
    ? analytics.filter((group) => group.vehicle_type === selectedVehicleType)
    : [];

  const selectedAnalyticsGroup =
    selectedVehicleType && selectedCategory
      ? analytics.find(
          (group) =>
            group.vehicle_type === selectedVehicleType &&
            group.category === selectedCategory
        )
      : null;

  const handleVehicleTypeSelect = (vehicleType: string): void => {
    setSelectedVehicleType(vehicleType);
    setSelectedCategory(null);
  };

  const handleCategorySelect = (category: string): void => {
    setSelectedCategory(category);
  };

  const handleAnalyticsBack = (): void => {
    if (selectedCategory) {
      setSelectedCategory(null);
      return;
    }

    if (selectedVehicleType) {
      setSelectedVehicleType(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto mt-20 flex max-w-[900px] flex-col gap-4 rounded-2xl bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.08)] max-[640px]:mt-16 max-[640px]:p-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState onRetry={() => fetchReviews(true)} />;
  }

  return (
    <div className="mx-auto mt-20 mb-10 flex max-w-[900px] flex-col gap-4 rounded-2xl bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.08)] max-[768px]:mx-4 max-[768px]:mt-16 max-[768px]:p-5 max-[480px]:mt-[100px] max-[480px]:p-4">
      <div>
        <Link
          to="/"
          className="mb-10 mt-[-20px] inline-flex items-center justify-start rounded-md p-2 text-[rgb(0,64,128)] transition-colors hover:bg-[#eaf2f8]"
        >
          <ArrowLeft size={30} />
        </Link>
      </div>

      <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-4 max-[480px]:flex-col max-[480px]:items-stretch">
        <div className="flex items-center gap-3">
          {showAnalytics && (selectedVehicleType || selectedCategory) && (
            <button
              type="button"
              onClick={handleAnalyticsBack}
              aria-label={t("adminReviews.goBack")}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition cursor-pointer hover:bg-gray-50 hover:text-[#004080]"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          <h1 className="text-xl font-bold text-[#004080]">
            {showAnalytics
              ? t("adminReviews.analyticsTitle")
              : t("adminReviews.title")}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAnalytics((previous) => !previous)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#004080] px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer hover:bg-[#003366] max-[480px]:w-full"
        >
          <BarChart3 size={18} />
          {showAnalytics
            ? t("adminReviews.viewReviews")
            : t("adminReviews.reviewsAnalytics")}
        </button>
      </div>

      {showAnalytics ? (
        <>
          {analyticsLoading ? (
            <div className="flex min-h-[300px] items-center justify-center text-gray-500">
              {t("adminReviews.loadingAnalytics")}
            </div>
          ) : analyticsError ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
              <p className="mb-4 text-[15px] text-red-600">{analyticsError}</p>
              <button
                type="button"
                onClick={fetchAnalytics}
                className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-white transition hover:bg-gray-800"
              >
                <RefreshCw size={18} />
                {t("adminReviews.retry")}
              </button>
            </div>
          ) : !analytics.length ? (
            <div className="py-16 text-center text-base font-medium text-gray-500">
              {t("adminReviews.noAnalytics")}
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {!selectedVehicleType && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      {t("adminReviews.vehicleTypes")}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {t("adminReviews.selectVehicleType")}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 max-[480px]:grid-cols-1">
                    {vehicleTypes.map((vehicleType) => {
                      const categoryCount = analytics.filter(
                        (group) => group.vehicle_type === vehicleType
                      ).length;

                      return (
                        <button
                          key={vehicleType}
                          type="button"
                          onClick={() => handleVehicleTypeSelect(vehicleType)}
                          className="rounded-xl border border-gray-200 bg-white p-5 text-left transition-all duration-200 cursor-pointer hover:-translate-y-[1px] hover:border-[#004080] hover:shadow-md"
                        >
                          <h3 className="text-lg font-bold capitalize text-[#004080]">
                            {translateAnalyticsValue(vehicleType)}
                          </h3>
                          <p className="mt-2 text-sm text-gray-500">
                            {t("adminReviews.ratedCategories", {
                              count: categoryCount,
                            })}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {selectedVehicleType && !selectedCategory && (
                <>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {translateAnalyticsValue(selectedVehicleType)}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-gray-900">
                      {t("adminReviews.ratedCategoriesTitle")}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {t("adminReviews.selectCategory")}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 max-[480px]:grid-cols-1">
                    {vehicleCategories.map((group) => (
                      <button
                        key={`${group.vehicle_type}-${group.category}`}
                        type="button"
                        onClick={() => handleCategorySelect(group.category)}
                        className="rounded-xl border border-gray-200 bg-white p-5 text-left transition-all duration-200 cursor-pointer hover:-translate-y-[1px] hover:border-[#004080] hover:shadow-md"
                      >
                        <h3 className="text-lg font-bold capitalize text-[#004080]">
                          {translateAnalyticsValue(group.category)}
                        </h3>
                        <p className="mt-2 text-sm text-gray-500">
                          {t("adminReviews.ratedBrands", {
                            count: group.brands.length,
                          })}
                        </p>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {selectedVehicleType && selectedCategory && selectedAnalyticsGroup && (
                <>
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {translateAnalyticsValue(selectedVehicleType)}
                    </p>
                    <h2 className="mt-1 text-lg font-bold capitalize text-gray-900">
                      {t("adminReviews.categoryRatings", {
                        category: translateAnalyticsValue(selectedCategory),
                      })}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {t("adminReviews.brandComparisonDescription", {
                        vehicle: translateAnalyticsValue(selectedVehicleType),
                        category: translateAnalyticsValue(selectedCategory),
                      })}
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <div className="mb-5">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-base font-bold text-[#004080]">
                          {t("adminReviews.brandComparison")}
                        </h3>
                        <span className="shrink-0 text-sm text-gray-500">
                          {t("adminReviews.brandsCount", {
                            count: selectedAnalyticsGroup.brands.length,
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-6">
                      {selectedAnalyticsGroup.brands.map((brand) => (
                        <div key={brand.brand} className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-3">
                            <span className="min-w-0 break-words text-[15px] font-semibold text-gray-800">
                              {brand.brand}
                            </span>
                            <div className="flex shrink-0 items-center gap-3 text-sm">
                              <span className="flex items-center gap-1 font-semibold text-gray-700">
                                <Star size={16} className="fill-yellow-400 stroke-yellow-400" />
                                {Number(brand.average_rating).toFixed(1)}
                              </span>
                              <span className="text-gray-500">
                                ({t("adminReviews.reviewsCount", {
                                  count: brand.total_reviews,
                                })})
                              </span>
                            </div>
                          </div>
                          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full bg-[#004080] transition-all duration-500"
                              style={{
                                width: `${getRatingWidth(Number(brand.average_rating))}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {selectedVehicleType && selectedCategory && !selectedAnalyticsGroup && (
                <div className="py-16 text-center text-base font-medium text-gray-500">
                  {t("adminReviews.noRatingsForCombination")}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="text-[15px] font-medium text-gray-700">
            <strong>{t("adminReviews.totalReviews")}:</strong> {reviews.length}
          </div>

          {reviews.length === 0 ? (
            <EmptyState />
          ) : (
            orderedReviews.map((review) => {
              const isAvailable = isSparePartAvailable(review);

              const reviewContent = (
                <div
                  className={`relative rounded-xl border border-gray-200 bg-white p-4 transition-all duration-200 ${
                    isAvailable
                      ? "hover:-translate-y-[1px] hover:shadow-md"
                      : ""
                  }`}
                >
                  {isAvailable && hasUnreadReview(review.id) && (
                    <span
                      className="absolute right-3 top-1 z-10 h-3 w-3 rounded-full bg-red-600 ring-2 ring-white"
                      aria-label="Unread review"
                    />
                  )}

                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ProfileCircle
                        displayName={review.user_display_name?.trim() || "User"}
                      />
                      <div className="min-w-0">
                        <strong className="block break-words text-[15px] font-semibold text-[#004080]">
                          {review.user_display_name}{" "}
                          <span className="font-normal text-gray-500">
                            ({review.user_email})
                          </span>
                        </strong>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-gray-500">
                      {formatDate(review.created_at)}
                    </span>
                  </div>

                  {review.sparepart && (
                    <div className="my-3">
                      {review.sparepart.image_url && (
                        <div
                          className={`relative w-fit overflow-hidden rounded-lg bg-gray-50 ${
                            !isAvailable ? "opacity-70" : ""
                          }`}
                        >
                          <img
                            src={review.sparepart.image_url}
                            alt={`${review.sparepart.brand} spare part`}
                            className={`max-h-[120px] max-w-[120px] object-contain ${
                              !isAvailable ? "grayscale" : ""
                            }`}
                          />
                          {!isAvailable && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/50 px-1 text-center text-xs font-bold text-white">
                              {t("buyerOrders.outOfStock")}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-3 mb-3">
                        <p
                          className={`text-base font-bold ${
                            isAvailable ? "text-[#004080]" : "text-gray-500"
                          }`}
                        >
                          {review.sparepart.brand} {review.sparepart.category}{" "}
                          {t("common.for")} {review.sparepart.vehicle_type}
                        </p>
                        <p
                          className={`mt-1 text-lg font-semibold ${
                            isAvailable ? "text-red-600" : "text-gray-500"
                          }`}
                        >
                          KES {Number(review.sparepart.buying_price).toLocaleString()}
                          {Number(review.sparepart.discount_percentage) > 0 && (
                            <span className="ml-[5px] text-sm text-gray-500">
                              (-{Number(review.sparepart.discount_percentage).toFixed(0)}%)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  )}

                  {!isAvailable && (
                    <span className="mb-3 inline-block rounded-md bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-600">
                      {t("buyerOrders.outOfStock")}
                    </span>
                  )}

                  <div
                    className="mb-2 flex items-center gap-1"
                    aria-label={t("adminReviews.ratingLabel", {
                      rating: review.rating,
                    })}
                  >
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

                  {review.comment && (
                    <p className="mb-3 text-[15px] leading-6 text-gray-700">
                      {review.comment}
                    </p>
                  )}

                  <div className="flex gap-6 text-sm text-gray-500">
                    <span
                      className="flex items-center gap-1"
                      aria-label={t("adminReviews.likes", {
                        count: review.total_likes,
                      })}
                    >
                      <ThumbsUp size={18} />
                      {review.total_likes}
                    </span>
                    <span
                      className="flex items-center gap-1"
                      aria-label={t("adminReviews.dislikes", {
                        count: review.total_dislikes,
                      })}
                    >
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
                    markIndividualReviewAsSeen(review.id);
                    handleReviewClick(event, review.sparepart_id);
                  }}
                  className="text-inherit no-underline"
                >
                  {reviewContent}
                </Link>
              ) : (
                <div
                  key={review.id}
                  aria-disabled="true"
                  className="cursor-not-allowed select-none"
                >
                  {reviewContent}
                </div>
              );
            })
          )}
        </>
      )}
    </div>
  );
};

export default AdminReviews;
