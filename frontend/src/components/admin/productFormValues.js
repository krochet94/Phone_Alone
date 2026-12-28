// Values and payload rules for the shared New/Update product form. Pure, so the
// form component stays about layout and these are tested on their own.
import { EMPTY_SPECS } from "./SpecFields";

export const EMPTY_PRODUCT = {
  name: "",
  price: 0,
  brand: "Samsung",
  specs: EMPTY_SPECS,
  description: "",
  stock: 0,
  seller: "",
};

// Form values for an existing product; missing fields fall back to the empty form.
export function formFromProduct(product = {}) {
  const specs = product.specs || {};
  return {
    name: product.name ?? EMPTY_PRODUCT.name,
    price: product.price ?? EMPTY_PRODUCT.price,
    brand: product.brand || EMPTY_PRODUCT.brand,
    specs: { ...EMPTY_SPECS, ...specs, camera: { ...EMPTY_SPECS.camera, ...specs.camera } },
    description: product.description ?? EMPTY_PRODUCT.description,
    stock: product.stock ?? EMPTY_PRODUCT.stock,
    seller: product.seller ?? EMPTY_PRODUCT.seller,
  };
}

// The multipart body both product endpoints take: specs as JSON, one
// `images` entry per new picture (none = keep the current pictures).
export function productFormData(form, images = []) {
  const data = new FormData();
  ["name", "price", "brand", "description", "stock", "seller"].forEach((key) => data.set(key, form[key]));
  data.set("specs", JSON.stringify(form.specs));
  images.forEach((image) => data.append("images", image));
  return data;
}
