import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PaymentCancel = () => {
  const { t } = useTranslation();
  const hasRun = useRef<boolean>(false);

  useEffect(() => {
    if (hasRun.current) return;

    hasRun.current = true;

    toast.error(t("paymentCancel.toastMessage"), {
      autoClose: 3000,
    });
  }, [t]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-5 mt-20">
      <div
        className="
          w-full
          max-w-[500px]
          text-center
          p-8
          rounded-xl
          bg-white
          shadow-[0_4px_12px_rgba(0,0,0,0.1)]
        "
      >
        <h1 className="mb-3 text-3xl font-bold text-red-600">
          {t("paymentCancel.title")}
        </h1>

        <p className="text-gray-500 leading-relaxe mb-10">
          {t("paymentCancel.description")}
        </p>
        <Link
          to="/"
          className="
            inline-block
            rounded-md
            bg-blue-600
            px-6
            py-3
            font-bold
            text-white
            transition-colors
            hover:bg-blue-700
        "
        >
          {t("paymentSuccess.continueShopping")}
        </Link>
      </div>
    </div>
  );
};

export default PaymentCancel;