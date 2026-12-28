import React, { Suspense, useEffect } from "react";
import { Outlet } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import Sidebar from "./Sidebar";
import Loader from "../layouts/Loader";
import { getAdminProducts } from "../../actions/productActions";
import { allOrders } from "../../actions/orderActions";
import { navBadges, useCollapsedNav } from "./adminNav";
import "./admin.css";

// Frame around every admin page: the menu plus the page itself. Loads the
// product and order lists once so the menu badges (and the dashboard) have them.
const AdminLayout = () => {
  const dispatch = useDispatch();
  const [collapsed, toggle] = useCollapsedNav();
  const { products = [] } = useSelector((state) => state.products);
  const { orders = [] } = useSelector((state) => state.allOrders);

  useEffect(() => {
    dispatch(getAdminProducts());
    dispatch(allOrders());
  }, [dispatch]);

  return (
    <div className={`admin-shell${collapsed ? " is-collapsed" : ""}`}>
      <Sidebar collapsed={collapsed} onToggle={toggle} badges={navBadges(products, orders)} />
      <div className="admin-main">
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
};

export default AdminLayout;
