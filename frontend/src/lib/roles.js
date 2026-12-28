import { useSelector } from "react-redux";

// Admins browse the storefront view-only: no cart, wishlist, reviews,
// checkout or customer pages. One place decides who counts as an admin.
export const isAdmin = (user) => user?.role === "admin";

export const useIsAdmin = () => useSelector((state) => isAdmin(state.auth.user));

// Where an admin lands after signing in, keeping admin deep links.
export const adminLanding = (path) =>
  path.startsWith("/admin") || path.startsWith("/dashboard") ? path : "/dashboard";
