import React, { useEffect, useState } from "react";
import SpecFields, { EMPTY_SPECS } from "./SpecFields";
import { useNavigate, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  updateProduct,
  getProductDetails,
  clearErrors,
} from "../../actions/productActions";
import MetaData from "../layouts/MetaData";
import Sidebar from "./Sidebar";
import { useBrands } from "../../lib/useBrands";
import "../../App.css";
import { useMarkTried } from "../../lib/tried";

const UpdateProduct = () => {
  useMarkTried("admin-product");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const [updateData, setUpdateData] = useState(true);
  const [name, setName] = useState("");
  const [price, setPrice] = useState(0);
  const [brand, setBrand] = useState("Samsung");
  const [specs, setSpecs] = useState(EMPTY_SPECS);
  const [description, setDescription] = useState("");
  const [stock, setStock] = useState(0);
  const [seller, setSeller] = useState("");
  const [images, setImages] = useState([]);
  const [oldImages, setOldImages] = useState([]); //previous images uploaded
  const [imagesPreview, setImagesPreview] = useState([]);
  const { error, product } = useSelector((state) => state.productDetails);
  const { loading, error: updateError, isUpdated } = useSelector(
    (state) => state.product
  );
  const UPDATE_PRODUCT_RESET = "UPDATE_PRODUCT_RESET";
  const brands = useBrands();

  const onChange = (e) => {
    const files = Array.from(e.target.files);
    setImagesPreview([]);
    setImages([]);
    setOldImages([]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setImagesPreview((oldArray) => [...oldArray, reader.result]);
          setImages((oldArray) => [...oldArray, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const submitHandler = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.set("name", name);
    formData.set("price", price);
    formData.set("brand", brand);
    formData.set("specs", JSON.stringify(specs));
    formData.set("description", description);
    formData.set("stock", stock);
    formData.set("seller", seller);
    images.forEach((image) => {
      formData.append("images", image);
    });
    dispatch(updateProduct(product._id, formData));
  };

  useEffect(() => {
    if (product && product._id !== id) {
      dispatch(getProductDetails(id));
    } else {
      if(updateData){
        setUpdateData(false);
        dispatch(getProductDetails(id));
      }
      setName(product.name);
      setPrice(product.price);
      setBrand(product.brand);
      setSpecs({ ...EMPTY_SPECS, ...product.specs, camera: { ...EMPTY_SPECS.camera, ...product.specs?.camera } });
      setDescription(product.description);
      setSeller(product.seller);
      setStock(product.stock);
      setOldImages(product.images);
    }
    if (error) {
      toast.error(error);
      dispatch(clearErrors());
    }
    if (updateError) {
      toast.error(updateError);
      dispatch(clearErrors());
    }
    if (isUpdated) {
      navigate("/admin/products");
      toast.success("Product updated successfully");
      dispatch({ type: UPDATE_PRODUCT_RESET });
    }
  }, [
    dispatch,
    error,
    updateError,
    isUpdated,
    product,
    id,
    navigate,
    updateData,
  ]);

  return (
    <>
      <MetaData title="Update Product - Admin" />
      <div className="row">
        <div className="col-12 col-md-3">
          <Sidebar />
        </div>
        <div className="col-12 col-md-9 px-5">
          <div className="wrapper my-5">
            <form
              className="shadow-lg"
              encType="multipart/form-data"
              onSubmit={submitHandler}
            >
              <h1 className="mb-4">Update Product</h1>

              <div className="form-group">
                <label htmlFor="name_field">Name</label>
                <input
                  type="text"
                  id="name_field"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="price_field">Price ($)</label>
                <input
                  type="number"
                  id="price_field"
                  className="form-control"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="brand_field">Brand</label>
                <select
                  className="form-control"
                  id="brand_field"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                >
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              <SpecFields specs={specs} onChange={setSpecs} />

              <div className="form-group">
                <label htmlFor="description_field">Description</label>
                <textarea
                  className="form-control"
                  id="description_field"
                  rows="8"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>

              <div className="form-group">
                <label htmlFor="stock_field">Stock (units)</label>
                <input
                  type="number"
                  id="stock_field"
                  className="form-control"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="seller_field">Seller Name</label>
                <input
                  type="text"
                  id="seller_field"
                  className="form-control"
                  value={seller}
                  onChange={(e) => setSeller(e.target.value)}
                />
              </div>

              <div className="form-group">
                <p className="form-label mb-2">Images</p>

                <div className="custom-file">
                  <input
                    type="file"
                    name="product_images"
                    className="custom-file-input"
                    id="customFile2"
                    accept="image/*"
                    onChange={onChange}
                    multiple
                  />
                  <label className="custom-file-label" htmlFor="customFile2">
                    Choose Images
                  </label>
                </div>
                {oldImages.map((img) => (
                  <img
                    className="mt-3 me-2"
                    height="55"
                    src={img.url}
                    key={img.url}
                    alt="Current product image"
                  />
                ))}
                {imagesPreview.map((img) => (
                  <img
                    className="mt-3 me-2"
                    height="55"
                    src={img}
                    key={img}
                    alt="Preview"
                  />
                ))}
              </div>

              <button
                id="login_button"
                type="submit"
                className="btn w-100 py-3"
                disabled={loading ? true : false}
              >
                UPDATE
              </button>
                  
              {/* <div className="form-group">
                <textarea
                  className="form-control"
                  rows="8"
                  value={JSON.stringify(specs)}
                ></textarea>
              </div>
 */}
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default UpdateProduct;
