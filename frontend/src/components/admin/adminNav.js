// The admin menu: its pages, which one is open, and the "needs attention"
// counts shown as badges.
import { useState } from "react";
import { lowStock } from "./dashboardStats";

export const NAV_ITEMS = [
  { key: "dashboard", to: "/dashboard", label: "Dashboard", match: "/dashboard" },
  { key: "products", to: "/admin/products", label: "Products", match: "/admin/product" },
  { key: "orders", to: "/admin/orders", label: "Orders", match: "/admin/order" },
  { key: "users", to: "/admin/users", label: "Users", match: "/admin/user" },
  { key: "reviews", to: "/admin/reviews", label: "Reviews", match: "/admin/reviews" },
];

// Index of the menu item for this path (detail pages count as their list), or -1.
export const activeIndex = (pathname) =>
  NAV_ITEMS.findIndex((item) => pathname.startsWith(item.match));

export const LOW_RATING = 2;

export function navBadges(products = [], orders = []) {
  return {
    products: lowStock(products).length,
    orders: orders.filter((o) => o.orderStatus === "Processing").length,
    reviews: products.reduce(
      (n, p) => n + (p.reviews || []).filter((r) => Number(r.rating) <= LOW_RATING).length,
      0
    ),
  };
}

// What a badge means, for screen readers and the tooltip.
export const BADGE_TEXT = {
  products: (n) => `${n} low on stock`,
  orders: (n) => `${n} to ship`,
  reviews: (n) => `${n} rated ${LOW_RATING} stars or less`,
};

const KEY = "pa-admin-nav";

const readCollapsed = () => {
  try {
    return localStorage.getItem(KEY) === "collapsed";
  } catch {
    return false;
  }
};

// Whether the desktop menu is folded to icons; remembered between visits.
export function useCollapsedNav() {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      if (next) localStorage.setItem(KEY, "collapsed");
      else localStorage.removeItem(KEY);
    } catch {
      // Private mode: the choice just lasts until reload.
    }
  };
  return [collapsed, toggle];
}
