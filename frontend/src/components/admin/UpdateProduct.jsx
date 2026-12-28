import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { updateProduct, getProductDetails, getAdminProducts, clearErrors } from "../../actions/productActions";
import MetaData from "../layouts/MetaData";
import Loader from "../layouts/Loader";
import { useMarkTried } from "../../lib/tried";
import ProductForm from "./ProductForm";
import { formFromProduct } from "./productFormValues";

// Admin Update Product: the shared form, filled from a fresh copy of the product.
const UpdateProduct = () => {
  useMarkTried("admin-product");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { loading: loadingProduct, error, product = {} } = useSelector((state) => state.productDetails);
  const { loading, error: updateError, isUpdated } = useSelector((state) => state.product);
  const initial = useMemo(() => formFromProduct(product), [product]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    dispatch(getProductDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (error) setFailed(true);
    if (error || updateError) {
      toast.error(error || updateError);
      dispatch(clearErrors());
    }
    if (isUpdated) {
      toast.success("Product updated");
      dispatch({ type: "UPDATE_PRODUCT_RESET" });
      dispatch(getAdminProducts());
      navigate("/admin/products");
    }
  }, [dispatch, error, updateError, isUpdated, navigate]);

  const ready = product._id === id && !loadingProduct;
  return (
    <>
      <MetaData title="Update Product - Admin" />
      <div className="admin-page">
        {ready ? (
          <ProductForm
            key={product._id}
            title="Update Product"
            submitLabel="Save changes"
            initial={initial}
            currentImages={product.images || []}
            loading={loading}
            onSubmit={(data) => dispatch(updateProduct(id, data))}
          />
        ) : failed ? (
          <p className="my-5">
            This product could not be loaded. <Link to="/admin/products">Back to all products</Link>
          </p>
        ) : (
          <Loader />
        )}
      </div>
    </>
  );
};

export default UpdateProduct;
