import { useEffect, useState } from "react";
import axios from "axios";

// Every phone in the light summary shape (GET /products/summary), loaded once
// per visit and shared by compare, wishlist, the phone finder and related phones.
let request = null;

export function fetchCatalog() {
  request ??= axios
    .get("/api/v1/products/summary")
    .then(({ data }) => data.products || [])
    .catch((error) => {
      request = null;
      throw error;
    });
  return request;
}

export const resetCatalogCache = () => {
  request = null;
};

// { products: [] | null (loading), error }
export function useCatalog() {
  const [state, setState] = useState({ products: null, error: null });
  useEffect(() => {
    let live = true;
    fetchCatalog()
      .then((products) => live && setState({ products, error: null }))
      .catch((error) => live && setState({ products: [], error }));
    return () => {
      live = false;
    };
  }, []);
  return state;
}
