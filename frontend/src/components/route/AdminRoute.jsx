import React from "react";
import { Outlet, Navigate } from "react-router";
import { useSelector } from "react-redux";
import { DEMO_ADMIN_LOCKED } from "../../lib/demo";

// The public demo admin sees every admin page with a note on top; the API
// refuses its changes (403), which the pages show as an error toast.
const AdminRoute = () => {
  const { loading, user } = useSelector((state) => state.auth);
  if (loading !== false) return null;
  if (user?.role !== "admin") return <Navigate to="/" />;
  return (
    <>
      {user.demoAdmin && (
        <p className="alert alert-info rounded-0 mb-0 text-center py-2 small" role="status">
          {DEMO_ADMIN_LOCKED}. Look around: customer emails and addresses are masked.
        </p>
      )}
      <Outlet />
    </>
  );
};

export default AdminRoute;
