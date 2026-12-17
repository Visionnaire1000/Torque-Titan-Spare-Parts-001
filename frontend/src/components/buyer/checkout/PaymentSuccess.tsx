import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { useCart } from "../../../contexts/CartContext";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import config from "../../../config";

type PaymentStatus =
  | "processing"
  | "success"
  | "pending"
  | "failed";

interface PaymentResponse {
  success?: boolean;
  processing?: boolean;
  pending?: boolean;
  error?: string;
  message?: string;
}

const STRIPE_POLL_INTERVAL = 2000;
const STRIPE_MAX_ATTEMPTS = 15;

const PaymentSuccess = (): React.JSX.Element => {
  const { authFetch } = useAuth();
  const { loadCart } = useCart();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>("processing");

  useEffect(() => {
    let cancelled = false;

    const wait = (): Promise<void> =>
      new Promise((resolve) =>
        setTimeout(resolve, STRIPE_POLL_INTERVAL)
      );

    const handlePayment = async (): Promise<void> => {
      const paypalOrderId = searchParams.get("token");
      const paymentMethod = searchParams.get("method");
      const stripeSessionId = searchParams.get("session_id");

      try {
        if (paypalOrderId) {
          const response = await authFetch(
            `${config.API_BASE_URL}/checkout/paypal-capture/`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                paypal_order_id: paypalOrderId,
              }),
            }
          );

          const data =
            (await response.json()) as PaymentResponse;

          if (!response.ok || !data.success) {
            throw new Error(
              data.error ||
                t("paymentSuccess.errors.paypalPaymentFailed")
            );
          }

          await loadCart();

          if (!cancelled) {
            setPaymentStatus("success");
          }

          return;
        }

        if (paymentMethod === "paystack") {
          await loadCart();

          if (!cancelled) {
            setPaymentStatus("success");
          }

          return;
        }

        if (!stripeSessionId) {
          throw new Error(
            t("paymentSuccess.errors.paymentCompletionFailed")
          );
        }

        let verified = false;
        let definitelyFailed = false;

        for (
          let attempt = 0;
          attempt < STRIPE_MAX_ATTEMPTS;
          attempt++
        ) {
          if (cancelled) {
            return;
          }

          try {
            const response = await authFetch(
              `${config.API_BASE_URL}/checkout/verify-stripe-session/`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  session_id: stripeSessionId,
                }),
              }
            );

            const data =
              (await response.json()) as PaymentResponse;

            if (response.ok && data.success === true) {
              verified = true;
              break;
            }

            if (
              response.status === 400 &&
              data.processing !== true &&
              data.pending !== true
            ) {
              definitelyFailed = true;
              break;
            }

            if (
              response.status === 404 ||
              response.status === 401
            ) {
              definitelyFailed = true;
              break;
            }
          } catch (error) {
            console.error(
              "Stripe payment verification attempt failed:",
              error
            );
          }

          if (attempt < STRIPE_MAX_ATTEMPTS - 1) {
            await wait();
          }
        }

        if (cancelled) {
          return;
        }

        if (verified) {
          await loadCart();

          if (!cancelled) {
            setPaymentStatus("success");
          }

          return;
        }

        if (definitelyFailed) {
          setPaymentStatus("failed");
          return;
        }

        setPaymentStatus("pending");
      } catch (error) {
        console.error("Payment completion error:", error);

        if (!cancelled) {
          setPaymentStatus("failed");

          toast.error(
            error instanceof Error
              ? error.message
              : t("paymentSuccess.errors.paymentCompletionFailed")
          );
        }
      }
    };

    void handlePayment();

    return () => {
      cancelled = true;
    };
  }, [authFetch, loadCart, searchParams, t]);

  if (
    paymentStatus === "processing" ||
    paymentStatus === "pending"
  ) {
    return (
      <div className="mt-[50px] mt-20 flex min-h-[70vh] items-center justify-center p-5">
        <div className="w-full max-w-[500px] rounded-xl bg-white p-8 text-center shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
          <h1 className="mb-3 text-3xl font-bold">
            {t("paymentSuccess.completingPayment")}
          </h1>

          <p className="mb-6 leading-relaxed text-gray-500">
            {t("paymentSuccess.confirmingPayment")}
          </p>

          {paymentStatus === "pending" && (
            <Link
              to="/orders"
              className="inline-block rounded-md bg-blue-600 px-6 py-3 font-bold text-white transition-colors hover:bg-blue-700"
            >
              {t("paymentSuccess.continueShopping")}
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (paymentStatus === "failed") {
    return (
      <div className="mt-[50px] flex min-h-[70vh] items-center justify-center p-5">
        <div className="w-full max-w-[500px] rounded-xl bg-white p-8 text-center shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
          <h1 className="mb-3 text-3xl font-bold">
            {t("paymentSuccess.paymentFailedTitle")}
          </h1>

          <p className="mb-6 leading-relaxed text-gray-500">
            {t("paymentSuccess.paymentFailedDescription")}
          </p>

          <Link
            to="/checkout"
            className="inline-block rounded-md bg-blue-600 px-6 py-3 font-bold text-white transition-colors hover:bg-blue-700"
          >
            {t("paymentSuccess.returnToCheckout")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-[50px] flex min-h-[70vh] items-center justify-center p-5">
      <div className="w-full max-w-[500px] rounded-xl bg-white p-8 text-center shadow-[0_4px_12px_rgba(0,0,0,0.1)]">
        <h1 className="mb-3 text-3xl font-bold">
          {t("paymentSuccess.paymentSuccessfulTitle")}
        </h1>

        <p className="mb-6 leading-relaxed text-gray-500">
          {t("paymentSuccess.paymentSuccessfulDescription")}
        </p>

        <Link
          to="/"
          className="inline-block rounded-md bg-blue-600 px-6 py-3 font-bold text-white transition-colors hover:bg-blue-700"
        >
          {t("paymentSuccess.continueShopping")}
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;
