import React from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useIsAdmin } from "../../lib/roles";

// Shopper-only pages (cart, checkout, own orders, wishlist, profile). Admins
// browse the storefront view-only, so they go to the admin side instead; an
// order link opens the same order in the admin view.
const CustomerRoute = () => {
  const admin = useIsAdmin();
  const { pathname } = useLocation();
  if (!admin) return <Outlet />;
  const order = pathname.match(/^\/order\/([^/]+)$/);
  return <Navigate to={order ? `/admin/order/${order[1]}` : "/dashboard"} replace />;
};

export default CustomerRoute;
