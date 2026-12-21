import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const ScrollManager = () => {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    const isReturningToOrders =
      location.pathname === "/orders" &&
      navigationType === "POP";

    if (isReturningToOrders) {
      return;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname, location.key, navigationType]);

  return null;
};

export default ScrollManager;
