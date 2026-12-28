import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { getAdminProducts, deleteProduct, clearErrors } from "../../actions/productActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import { useConfirm } from "../layouts/ConfirmDialog";
import AdminTable from "./AdminTable";
import ClayIcon from "./ClayIcon";
import ProductToolbar from "./ProductToolbar";
import ProductRow from "./ProductRow";
import { DEFAULT_FILTERS, brandsOf, filterProducts, lowStockIds } from "./productTable";
import "./productTable.css";

const COLUMNS = [
  { label: "Picture", hidden: true },
  { label: "Name" },
  { label: "Price", end: true },
  { label: "Stock" },
  { label: "Rating" },
  { label: "Reviews", end: true },
  { label: "Actions", hidden: true },
];

// Admin All Products. AdminLayout loads the list once; this page only reloads
// it after a delete.
const ProductList = () => {
  const dispatch = useDispatch();
  const [confirm, confirmDialog] = useConfirm();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { loading, error, products = [] } = useSelector((state) => state.products);
  const { error: deleteError, isDeleted } = useSelector((state) => state.product);

  const brands = useMemo(() => brandsOf(products), [products]);
  const low = useMemo(() => lowStockIds(products), [products]);
  const maxStock = useMemo(() => Math.max(0, ...products.map((p) => Number(p.stock) || 0)), [products]);
  const shown = useMemo(() => filterProducts(products, filters), [products, filters]);

  useEffect(() => {
    if (error || deleteError) {
      toast.error(error || deleteError);
      dispatch(clearErrors());
    }
    if (isDeleted) {
      toast.success("Product deleted");
      dispatch({ type: "DELETE_PRODUCT_RESET" });
      dispatch(getAdminProducts());
    }
  }, [dispatch, error, deleteError, isDeleted]);

  const onDelete = async (product) => {
    const ok = await confirm({
      title: `Delete ${product.name}?`,
      body: "It leaves the catalog and every cart.",
      confirmLabel: "Delete",
    });
    if (ok) dispatch(deleteProduct(product._id));
  };

  return (
    <>
      <MetaData title="All Products - Admin" />
      {confirmDialog}
      <div className="admin-page">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 my-4">
          <h1 className="m-0">All Products</h1>
          <Link className="btn btn-primary d-inline-flex align-items-center" to="/admin/product">
            <ClayIcon name="new-product" className="me-2" />
            New product
          </Link>
        </div>
        <ProductToolbar filters={filters} onChange={setFilters} brands={brands} lowCount={low.size} />
        {loading && products.length === 0 ? (
          <Loader />
        ) : (
          <AdminTable
            caption="All products"
            columns={COLUMNS}
            count={shown.length}
            total={products.length}
            noun={products.length === 1 ? "product" : "products"}
            empty={products.length ? "No products match these filters." : "No products yet."}
            onClear={() => setFilters(DEFAULT_FILTERS)}
            stacked={false}
            className="product-table"
          >
            {shown.map((p) => (
              <ProductRow key={p._id} product={p} low={low.has(p._id)} maxStock={maxStock} onDelete={onDelete} />
            ))}
          </AdminTable>
        )}
      </div>
    </>
  );
};

export default ProductList;
