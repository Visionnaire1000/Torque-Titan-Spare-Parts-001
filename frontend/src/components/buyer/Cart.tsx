import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { Trash2, PlusCircle, MinusCircle, ShoppingCart, X, AlertTriangle } from "lucide-react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Cart = () => {
  const { t } = useTranslation();

  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    total,
    loading,
  } = useCart();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [showClearCartDialog, setShowClearCartDialog] =
    useState<boolean>(false);

  const hasUnavailableItems = items.some(
    (item) => !item.is_available
  );

  const translateCategory = (value: string): string => {
    const normalized = value.trim().toLowerCase();

    const categoryAliases: Record<string, string> = {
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

    const key = categoryAliases[normalized] ?? normalized;
    const translationKey = `productCategories.${key}`;
    const translated = t(translationKey);

    return translated === translationKey ? value : translated;
  };

  const getProductLabel = (
    brand: string,
    category: string,
    vehicleType: string
  ): string => {
    return `${brand} ${translateCategory(category)} ${t("common.productFor")} ${translateCategory(vehicleType)}`;
  };

  const handleCheckout = (): void => {
    if (!isAuthenticated) {
      toast.error(t("cart.checkoutLoginRequired"));

      navigate("/login", {
        state: { from: "/cart" },
      });

      return;
    }

    if (hasUnavailableItems) {
      toast.error(
        t("cart.removeUnavailableBeforeCheckout", {
          defaultValue:
            "Please remove unavailable items from your cart before checkout.",
        })
      );
      return;
    }

    navigate("/checkout");
  };

  const handleClearCart = async (): Promise<void> => {
    setShowClearCartDialog(false);

    try {
      await clearCart();
    } catch {
      toast.error(t("cart.clearFailed"));
    }
  };

  const handleCloseClearCartDialog = (): void => {
    setShowClearCartDialog(false);
  };

  if (loading) {
    return (
      <div
        className="
          mx-auto
          mt-[80px]
          mb-[60px]
          w-full
          px-4
          py-12
          max-[480px]:max-w-[480px]
          max-[480px]:p-[2px]
          max-[480px]:mt-[140px]
          lg:mt-[50px]
        "
      >
        <h1
          className="
            text-[rgb(0,64,128)]
            text-3xl
            font-bold
            max-[480px]:mt-5
            max-[480px]:ml-1
          "
        >
          {t("cart.title")}
        </h1>

        <div
          className="
            mt-6
            rounded-lg
            bg-white
            p-8
            text-center
            shadow-[0_4px_6px_rgba(0,0,0,0.1)]
          "
        >
          <ShoppingCart
            size={48}
            className="mx-auto animate-pulse text-[rgb(0,64,128)]"
          />

          <h2
            className="
              mt-5
              mb-2
              text-2xl
              font-semibold
              text-[rgb(0,64,128)]
            "
          >
            {t("cart.loading")}
          </h2>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className="
          mx-auto
          mt-[80px]
          mb-[60px]
          w-full
          max-[480px]:max-w-[480px]
          max-[480px]:p-[2px]
          max-[480px]:mt-[140px]
          px-4
          py-12
          lg:mt-[50px]
        "
      >
        <h1
          className="
            text-[rgb(0,64,128)]
            text-3xl
            font-bold
            max-[480px]:mt-5
            max-[480px]:ml-1
          "
        >
          {t("cart.title")}
        </h1>

        <div
          className="
            mt-6
            rounded-lg
            bg-white
            p-8
            text-center
            shadow-[0_4px_6px_rgba(0,0,0,0.1)]
          "
        >
          <ShoppingCart
            size={48}
            className="mx-auto text-[rgb(0,64,128)]"
          />

          <h2
            className="
              mt-5
              mb-2
              text-2xl
              font-semibold
              text-[rgb(255,0,0)]
            "
          >
            {t("cart.empty")}
          </h2>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className="
          mx-auto
          mt-[80px]
          mb-[60px]
          w-full
          px-4
          py-12
          max-[480px]:max-w-[480px]
          max-[480px]:p-[2px]
          max-[480px]:mt-[140px]
          lg:mt-[50px]
        "
      >
        {hasUnavailableItems && (
          <div
            role="alert"
            className="
              mb-5
              rounded-lg
              border
              border-amber-200
              bg-amber-50
              px-4
              py-3
              text-sm
              text-amber-800
            "
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                size={19}
                className="mt-0.5 shrink-0"
              />

              <p>
                {t("cart.unavailableItemsNotice", {
                  defaultValue:
                    "Some items in your cart are out of stock. Remove these items before proceeding to checkout.",
                })}
              </p>
            </div>
          </div>
        )}

        <div
          className="
            flex
            flex-col
            gap-[2px]
            max-[480px]:mr-1
            lg:flex-row
            lg:gap-8
          "
        >
          <div className="flex-[2]">
            <div
              className="
                overflow-x-auto
                rounded-lg
                bg-white
                shadow-[0_4px_6px_rgba(0,0,0,0.05)]
              "
            >
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border-b border-[#e0e0e0] p-4 text-left text-sm font-semibold uppercase text-[#555]">
                      {t("cart.item")}
                    </th>

                    <th className="border-b border-[#e0e0e0] p-4 text-left text-sm font-semibold uppercase text-[#555]">
                      {t("cart.price")}
                    </th>

                    <th className="border-b border-[#e0e0e0] p-4 text-left text-sm font-semibold uppercase text-[#555]">
                      {t("cart.quantity")}
                    </th>

                    <th className="border-b border-[#e0e0e0] p-4 text-left text-sm font-semibold uppercase text-[#555]">
                      {t("cart.subtotal")}
                    </th>

                    <th className="border-b border-[#e0e0e0] p-4 text-left text-sm font-semibold uppercase text-[#555]">
                      {t("cart.actions")}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => {
                    const unavailable = !item.is_available;

                    return (
                      <tr
                        key={item.id}
                        className={`
                          border-t
                          border-[#e0e0e0]
                          transition-colors
                          duration-200
                          ${
                            unavailable
                              ? "bg-gray-50/80"
                              : ""
                          }
                        `}
                      >
                        <td className="p-4 text-left">
                          <div
                            className={`
                              flex
                              flex-col
                              items-start
                              gap-3
                              ${
                                unavailable
                                  ? "opacity-55"
                                  : ""
                              }
                            `}
                          >
                            {unavailable ? (
                              <div className="block">
                                <img
                                  src={item.image}
                                  alt={item.brand}
                                  className="
                                    mx-auto
                                    ml-2
                                    h-auto
                                    w-20
                                    rounded
                                    object-cover
                                    shadow-[0_1px_4px_rgba(0,0,0,0.2)]
                                    grayscale
                                    sm:w-24
                                  "
                                />
                              </div>
                            ) : (
                              <Link
                                to={`/items/${item.sparepart_id}`}
                                className="block"
                              >
                                <img
                                  src={item.image}
                                  alt={item.brand}
                                  className="
                                    mx-auto
                                    ml-2
                                    h-auto
                                    w-20
                                    rounded
                                    object-cover
                                    shadow-[0_1px_4px_rgba(0,0,0,0.2)]
                                    sm:w-24
                                  "
                                />
                              </Link>
                            )}

                            <p
                              className="
                                text-center
                                text-md
                                font-bold
                                text-black
                              "
                            >
                              {getProductLabel(
                                item.brand,
                                item.category,
                                item.vehicle_type
                              )}
                            </p>

                            {unavailable && (
                              <span
                                className="
                                  inline-flex
                                  items-center
                                  gap-1.5
                                  rounded-md
                                  border
                                  border-red-200
                                  bg-red-50
                                  px-2.5
                                  py-1
                                  text-xs
                                  font-bold
                                  text-red-700
                                "
                              >
                                <AlertTriangle size={14} />
                                {t("cart.outOfStock", {
                                  defaultValue: "Out of stock",
                                })}
                              </span>
                            )}
                          </div>
                        </td>

                        <td
                          className={`
                            p-4
                            text-left
                            text-base
                            font-semibold
                            text-[rgb(255,0,0)]
                            ${
                              unavailable
                                ? "opacity-45"
                                : ""
                            }
                          `}
                        >
                          KES {item.buying_price.toLocaleString()}
                        </td>

                        <td className="p-4 text-left">
                          <div
                            className={`
                              flex
                              items-center
                              ${
                                unavailable
                                  ? "opacity-40"
                                  : ""
                              }
                            `}
                          >
                            <button
                              type="button"
                              disabled={unavailable}
                              onClick={() =>
                                updateQuantity(
                                  item.id,
                                  item.quantity - 1
                                )
                              }
                              aria-label={t(
                                "cart.decreaseQuantity",
                                {
                                  brand: item.brand,
                                }
                              )}
                              className="
                                flex
                                h-8
                                w-8
                                items-center
                                justify-center
                                rounded-md
                                border
                                border-[rgb(0,64,128)]
                                bg-[rgb(0,64,128)]
                                text-white
                                transition-all
                                duration-200
                                cursor-pointer
                                hover:border-[rgb(11,98,184)]
                                hover:bg-[rgb(9,39,69)]
                                disabled:cursor-not-allowed
                              "
                            >
                              <MinusCircle
                                size={18}
                                strokeWidth={2}
                              />
                            </button>

                            <span
                              className="
                                inline-block
                                w-8
                                text-center
                              "
                            >
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              disabled={unavailable}
                              onClick={() =>
                                updateQuantity(
                                  item.id,
                                  item.quantity + 1
                                )
                              }
                              aria-label={t(
                                "cart.increaseQuantity",
                                {
                                  brand: item.brand,
                                }
                              )}
                              className="
                                flex
                                h-8
                                w-8
                                items-center
                                justify-center
                                rounded-md
                                border
                                border-[rgb(0,64,128)]
                                bg-[rgb(0,64,128)]
                                text-white
                                transition-all
                                duration-200
                                cursor-pointer
                                hover:border-[rgb(11,98,184)]
                                hover:bg-[rgb(9,39,69)]
                                disabled:cursor-not-allowed
                              "
                            >
                              <PlusCircle
                                size={18}
                                strokeWidth={2}
                              />
                            </button>
                          </div>
                        </td>

                        <td
                          className={`
                            p-4
                            text-left
                            text-base
                            font-semibold
                            text-[rgb(255,0,0)]
                            ${
                              unavailable
                                ? "opacity-45"
                                : ""
                            }
                          `}
                        >
                          KES{" "}
                          {(
                            item.buying_price * item.quantity
                          ).toLocaleString()}
                        </td>

                        <td className="p-4 text-left">
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={t("cart.removeItem", {
                              brand: item.brand,
                            })}
                            className="
                              ml-[25px]
                              border-none
                              bg-transparent
                              text-[#e53e3e]
                              transition-colors
                              duration-200
                              cursor-pointer
                              hover:text-[#c53030]
                            "
                          >
                            <Trash2 size={22} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                className="
                  rounded-lg
                  bg-[rgb(200,0,0)]
                  px-[15px]
                  py-[10px]
                  text-white
                  transition-colors
                  duration-200
                  cursor-pointer
                  hover:bg-[rgb(160,0,0)]
                "
                onClick={() => setShowClearCartDialog(true)}
              >
                {t("cart.clearCart")}
              </button>
            </div>
          </div>

          <div
            className="
              flex-1
              rounded-xl
              bg-white
              p-6
              shadow-[0_4px_6px_rgba(0,0,0,0.1)]
            "
          >
            <div className="mb-6 max-[480px]:mb-[10px]">
              <div
                className="
                  flex
                  justify-between
                  border-b
                  border-[#e0e0e0]
                  py-3
                "
              ></div>

              <div
                className="
                  flex
                  justify-between
                  py-3
                  text-lg
                  font-semibold
                "
              >
                <span>{t("cart.total")}</span>

                <span
                  className="
                    mt-[2px]
                    text-lg
                    text-[rgb(255,0,0)]
                  "
                >
                  KES {total.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={hasUnavailableItems}
              className="
                rounded-lg
                bg-[rgb(0,64,128)]
                px-[15px]
                py-[10px]
                text-base
                text-white
                transition-colors
                cursor-pointer
                duration-200
                hover:bg-[rgb(3,34,65)]
                disabled:cursor-not-allowed
                disabled:opacity-50
                disabled:hover:bg-[rgb(0,64,128)]
              "
            >
              {t("cart.proceedToCheckout")}
            </button>

            {hasUnavailableItems && (
              <p className="mt-3 text-sm text-red-600">
                {t("cart.removeUnavailableBeforeCheckout", {
                  defaultValue:
                    "Remove out-of-stock items to continue to checkout.",
                })}
              </p>
            )}
          </div>
        </div>
      </div>

      {showClearCartDialog && (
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
            backdrop-blur-[1px]
          "
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseClearCartDialog();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-cart-title"
            aria-describedby="clear-cart-description"
            className="
              relative
              w-full
              max-w-[330px]
              rounded-xl
              bg-white
              p-5
              shadow-[0_15px_40px_rgba(0,0,0,0.25)]
            "
            onMouseDown={(event) => {
              event.stopPropagation();
            }}
          >
            <button
              type="button"
              onClick={handleCloseClearCartDialog}
              aria-label={t("cart.closeClearDialog")}
              className="
                absolute
                right-3
                top-3
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-full
                text-gray-400
                transition-all
                duration-200
                hover:bg-gray-100
                hover:text-gray-700
                focus:outline-none
                cursor-pointer
              "
            >
              <X size={17} />
            </button>

            <div className="flex flex-col items-center text-center">
              <div
                className="
                  mb-3
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-full
                  bg-red-100
                  text-red-600
                "
              >
                <Trash2
                  size={22}
                  strokeWidth={2}
                />
              </div>

              <h2
                id="clear-cart-title"
                className="
                  text-lg
                  font-bold
                  text-gray-900
                "
              >
                {t("cart.clearCartTitle")}
              </h2>

              <p
                id="clear-cart-description"
                className="
                  mt-2
                  max-w-[270px]
                  text-sm
                  leading-5
                  text-gray-600
                "
              >
                {t("cart.clearCartDescription", {
                  count: items.length,
                })}
              </p>

              <div
                className="
                  mt-5
                  flex
                  w-full
                  gap-2.5
                "
              >
                <button
                  type="button"
                  onClick={handleCloseClearCartDialog}
                  className="
                    flex-1
                    rounded-lg
                    border
                    border-gray-300
                    bg-white
                    px-3
                    py-2
                    text-sm
                    font-semibold
                    text-gray-700
                    transition-all
                    duration-200
                    hover:bg-gray-50
                    focus:outline-none
                    focus:ring-2
                    focus:ring-gray-300
                    cursor-pointer
                  "
                >
                  {t("cart.cancel")}
                </button>

                <button
                  type="button"
                  onClick={handleClearCart}
                  className="
                    flex-1
                    rounded-lg
                    bg-red-600
                    px-3
                    py-2
                    ml-5
                    text-sm
                    font-semibold
                    text-white
                    transition-all
                    duration-200
                    hover:bg-red-700
                    focus:outline-none
                    focus:ring-2
                    focus:ring-red-500
                    focus:ring-offset-1
                    cursor-pointer
                  "
                >
                  {t("cart.clearCart")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Cart;
