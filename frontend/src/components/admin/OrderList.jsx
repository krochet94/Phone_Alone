import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { allOrders, deleteOrder, clearErrors } from "../../actions/orderActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import { useConfirm } from "../layouts/ConfirmDialog";
import AdminTable from "./AdminTable";
import OrderToolbar from "./OrderToolbar";
import OrderRow from "./OrderRow";
import { DEFAULT_FILTERS, filterOrders, shortId, statusCounts } from "./orderTable";

const COLUMNS = [
  { label: "Order" },
  { label: "Customer" },
  { label: "Date" },
  { label: "Items" },
  { label: "Amount", end: true },
  { label: "Status" },
  { label: "Actions", hidden: true },
];

// Admin All Orders. AdminLayout loads the list once; this page only reloads it
// after a delete.
const OrderList = () => {
  const dispatch = useDispatch();
  const [confirm, confirmDialog] = useConfirm();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { loading, error, orders = [] } = useSelector((state) => state.allOrders);
  const { error: deleteError, isDeleted } = useSelector((state) => state.order);

  const counts = useMemo(() => statusCounts(orders), [orders]);
  const shown = useMemo(() => filterOrders(orders, filters), [orders, filters]);

  useEffect(() => {
    if (error || deleteError) {
      toast.error(error || deleteError);
      dispatch(clearErrors());
    }
    if (isDeleted) {
      toast.success("Order deleted");
      dispatch({ type: "DELETE_ORDER_RESET" });
      dispatch(allOrders());
    }
  }, [dispatch, error, deleteError, isDeleted]);

  const onDelete = async (order) => {
    const ok = await confirm({
      title: `Delete order ${shortId(order._id)}?`,
      body: "It is removed for the customer too.",
      confirmLabel: "Delete",
    });
    if (ok) dispatch(deleteOrder(order._id));
  };

  return (
    <>
      <MetaData title="All Orders - Admin" />
      {confirmDialog}
      <div className="admin-page">
        <h1 className="my-4">All Orders</h1>
        <OrderToolbar filters={filters} onChange={setFilters} counts={counts} />
        {loading && orders.length === 0 ? (
          <Loader />
        ) : (
          <AdminTable
            caption="All orders"
            columns={COLUMNS}
            count={shown.length}
            total={orders.length}
            noun={orders.length === 1 ? "order" : "orders"}
            empty={orders.length ? "No orders match these filters." : "No orders yet."}
            onClear={() => setFilters(DEFAULT_FILTERS)}
          >
            {shown.map((o) => (
              <OrderRow key={o._id} order={o} onDelete={onDelete} />
            ))}
          </AdminTable>
        )}
      </div>
    </>
  );
};

export default OrderList;
