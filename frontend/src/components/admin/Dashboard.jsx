import React, { useEffect } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import Sidebar from "./Sidebar";
import RevenueChart from "./RevenueChart";
import { getAdminProducts } from "../../actions/productActions";
import { allOrders } from "../../actions/orderActions";
import { allUsers } from "../../actions/userActions";
import { formatPrice } from "../../lib/format";
import { lowStock, orderKpis, revenueByMonth } from "./dashboardStats";
import "../../App.css";
import "./dashboard.css";
import { useMarkTried } from "../../lib/tried";

const STATUSES = ["Processing", "Shipped", "Delivered"];

const Kpi = ({ label, value, tone, to }) => (
  <div className="col-xl-3 col-sm-6 mb-3">
    <div className={`card stat-card ${tone} h-100`}>
      <div className="card-body">
        <p className="kpi-label mb-1">{label}</p>
        <p className="kpi-value mb-0">{value}</p>
      </div>
      {to && (
        <Link className="card-footer stat-link small" to={to}>
          View {label.toLowerCase()}
        </Link>
      )}
    </div>
  </div>
);

const LowStock = ({ products }) => (
  <section className="dash-panel" aria-labelledby="low_stock_heading">
    <h2 id="low_stock_heading" className="h6">Low stock</h2>
    {products.length === 0 ? (
      <p className="text-muted small mb-0">Every phone has more than 5 in stock.</p>
    ) : (
      <ul className="list-unstyled mb-0 low-stock">
        {products.slice(0, 6).map((p) => (
          <li key={p._id}>
            <Link to={`/admin/product/${p._id}`}>{p.name}</Link>
            <span className={p.stock === 0 ? "badge text-bg-danger" : "badge text-bg-warning"}>
              {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
            </span>
          </li>
        ))}
      </ul>
    )}
  </section>
);

const Dashboard = () => {
  useMarkTried("admin-dashboard");
  const dispatch = useDispatch();
  const { products = [] } = useSelector((state) => state.products);
  const { users = [] } = useSelector((state) => state.allUsers);
  const { orders = [], totalAmount = 0, loading } = useSelector((state) => state.allOrders);
  useEffect(() => {
    dispatch(getAdminProducts());
    dispatch(allOrders());
    dispatch(allUsers());
  }, [dispatch]);

  const kpis = orderKpis(orders, totalAmount);
  return (
    <>
      <MetaData title="Dashboard - Admin" />
      <div className="row">
        <div className="col-12 col-md-3">
          <Sidebar />
        </div>
        <div className="col-12 col-md-9 px-4 px-lg-5">
          <h1 className="my-4">Dashboard</h1>
          {loading ? (
            <Loader />
          ) : (
            <>
              <div className="row">
                <Kpi label="Revenue" value={formatPrice(kpis.revenue)} tone="stat-ink" />
                <Kpi label="Orders" value={kpis.count} tone="stat-wine" to="/admin/orders" />
                <Kpi label="Average order" value={formatPrice(kpis.average)} tone="stat-teal" />
                <Kpi label="Users" value={users.length} tone="stat-butter" to="/admin/users" />
              </div>
              <div className="row g-3 mb-4">
                <div className="col-lg-8">
                  <section className="dash-panel">
                    <RevenueChart months={revenueByMonth(orders)} />
                  </section>
                </div>
                <div className="col-lg-4 d-flex flex-column gap-3">
                  <section className="dash-panel" aria-labelledby="status_heading">
                    <h2 id="status_heading" className="h6">Orders by status</h2>
                    <dl className="status-counts mb-0">
                      {STATUSES.map((s) => (
                        <div key={s}><dt>{s}</dt><dd>{kpis.byStatus[s] || 0}</dd></div>
                      ))}
                    </dl>
                  </section>
                  <LowStock products={lowStock(products)} />
                  <p className="small mb-0">
                    <Link to="/admin/products">{products.length} products</Link> in the catalog
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
