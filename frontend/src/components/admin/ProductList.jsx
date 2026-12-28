import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faTrash } from "@fortawesome/free-solid-svg-icons";
import {
  getAdminProducts,
  deleteProduct,
  clearErrors,
} from "../../actions/productActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import SimpleTable from "../layouts/SimpleTable";
import { useConfirm } from "../layouts/ConfirmDialog";
import ClayIcon from "./ClayIcon";
import "../../App.css";

const ProductList = () => {
  const dispatch = useDispatch();
  const [confirm, confirmDialog] = useConfirm();
  const navigate = useNavigate();
  const DELETE_PRODUCT_RESET = "DELETE_PRODUCT_RESET";
  const { loading, error, products } = useSelector((state) => state.products);
  const { error: deleteError, isDeleted } = useSelector(
    (state) => state.product
  );

  const setProducts = () => {
    const data = {
      columns: [
        {
          label: "ID",
          field: "id",
          sort: "asc",
        },
        {
          label: "Name",
          field: "name",
          sort: "asc",
        },
        {
          label: "Price",
          field: "price",
          sort: "asc",
        },
        {
          label: "Stock",
          field: "stock",
          sort: "asc",
        },
        {
          label: "Actions",
          field: "actions",
        },
      ],
      rows: [],
    };

    products.forEach((product) => {
      data.rows.push({
        id: product._id,
        name: (
          <>
            <Link to={`/product/${product._id}`} target="_blank" rel="noreferrer">
              {product.name}
            </Link>
          </>
        ),
        price: `$${product.price}`,
        stock: product.stock,
        actions: (
          <>
            <Link
              to={`/admin/product/${product._id}`}
              className="btn btn-primary py-1 px-2"
              aria-label={`Edit ${product.name}`}
            >
              <FontAwesomeIcon icon={faPencil} />
            </Link>
            <button
              className="btn btn-danger py-1 px-2"
              aria-label={`Delete ${product.name}`}
              onClick={async () => {
                if (await confirm({ title: "Delete this product?", body: "It leaves the catalog and every cart.", confirmLabel: "Delete" })) {
                  dispatch(deleteProduct(product._id));
                }
              }}
            >
              <FontAwesomeIcon icon={faTrash} />
            </button>
          </>
        ),
      });
    });

    return data;
  };

  useEffect(() => {
    dispatch(getAdminProducts());
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    if (deleteError) {
      toast.error(deleteError);
      dispatch(clearErrors());
    }
    if (isDeleted) {
      toast.success("Product deleted succesfully...");
      dispatch({ type: DELETE_PRODUCT_RESET });
      navigate("/admin/products");
    }
  }, [dispatch, error, deleteError, isDeleted, navigate]);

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
        {loading ? (
          <Loader />
        ) : (
          <SimpleTable
            data={setProducts()}
            className="px-3"
          />
        )}
      </div>
    </>
  );
};

export default ProductList;
