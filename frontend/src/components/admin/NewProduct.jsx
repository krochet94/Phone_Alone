import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { newProduct, getAdminProducts, clearErrors } from "../../actions/productActions";
import MetaData from "../layouts/MetaData";
import ProductForm from "./ProductForm";
import { EMPTY_PRODUCT } from "./productFormValues";

// Admin New Product: the shared form, empty.
const NewProduct = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, success } = useSelector((state) => state.newProduct);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    if (success) {
      toast.success("Product added");
      dispatch({ type: "NEW_PRODUCT_RESET" });
      dispatch(getAdminProducts());
      navigate("/admin/products");
    }
  }, [dispatch, error, success, navigate]);

  return (
    <>
      <MetaData title="New Product - Admin" />
      <div className="admin-page">
        <ProductForm
          title="New Product"
          submitLabel="Create product"
          initial={EMPTY_PRODUCT}
          loading={loading}
          onSubmit={(data) => dispatch(newProduct(data))}
        />
      </div>
    </>
  );
};

export default NewProduct;
