import React, { useState } from "react";
import SpecFields from "./SpecFields";
import { useBrands } from "../../lib/useBrands";
import { productFormData } from "./productFormValues";

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// [key, label, type] for the plain inputs above the specs.
const BASICS = [
  ["name", "Name", "text"],
  ["price", "Price ($)", "number"],
  ["stock", "Stock (units)", "number"],
  ["seller", "Seller name", "text"],
];

// The product form shared by New Product and Update Product. `initial` fills
// it once (remount with a new key to refill); `currentImages` are the saved
// pictures, replaced only when new ones are chosen.
const ProductForm = ({ title, submitLabel, initial, currentImages = [], loading, onSubmit }) => {
  const brands = useBrands();
  const [form, setForm] = useState(initial);
  const [images, setImages] = useState([]);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const pickImages = async (e) => {
    const files = Array.from(e.target.files || []);
    setImages(await Promise.all(files.map(readAsDataUrl)));
  };

  const submit = (e) => {
    e.preventDefault();
    onSubmit(productFormData(form, images));
  };

  const shown = images.length ? images.map((src) => ({ src, alt: "New picture preview" }))
    : currentImages.map((img) => ({ src: img.url, alt: "Current product picture" }));

  return (
    <div className="wrapper my-5">
      <form className="product-form" encType="multipart/form-data" onSubmit={submit}>
        <h1 className="mb-4">{title}</h1>
        <div className="row g-2">
          {BASICS.map(([key, label, type]) => (
            <div className={`form-group ${key === "name" ? "col-12" : "col-sm-6"}`} key={key}>
              <label htmlFor={`${key}_field`}>{label}</label>
              <input type={type} id={`${key}_field`} className="form-control" value={form[key]} onChange={set(key)} />
            </div>
          ))}
          <div className="form-group col-sm-6">
            <label htmlFor="brand_field">Brand</label>
            <select className="form-select" id="brand_field" value={form.brand} onChange={set("brand")}>
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>

        <SpecFields specs={form.specs} onChange={(specs) => setForm((f) => ({ ...f, specs }))} />

        <div className="form-group">
          <label htmlFor="description_field">Description</label>
          <textarea className="form-control" id="description_field" rows="6" value={form.description}
            onChange={set("description")} />
        </div>

        <div className="form-group">
          <label htmlFor="images_field">Images</label>
          <input type="file" id="images_field" className="form-control" accept="image/*" multiple
            aria-describedby="images_help" onChange={pickImages} />
          <p id="images_help" className="form-text mb-0">
            {currentImages.length ? "New pictures replace the current ones." : "Pick one or more pictures."}
          </p>
          {shown.length > 0 && (
            <div className="product-form-previews">
              {shown.map((img, i) => <img key={`${i}-${img.src.slice(-24)}`} src={img.src} alt={img.alt} height="64" />)}
            </div>
          )}
        </div>

        <button id="login_button" type="submit" className="btn w-100 py-3" disabled={Boolean(loading)}>
          {submitLabel}
        </button>
      </form>
    </div>
  );
};

export default ProductForm;
