import { useEffect, useState } from "react";
import axios from "axios";

// The API owns the brand list (it validates products against it), so the
// admin forms load it from there instead of keeping their own copy.
let request = null;

export function fetchBrands() {
  request ??= axios
    .get("/api/v1/brands")
    .then(({ data }) => data.brands)
    .catch((error) => {
      request = null; // let the next form try again
      throw error;
    });
  return request;
}

export function useBrands() {
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    let active = true;
    fetchBrands()
      .then((list) => active && setBrands(list))
      .catch(() => active && setBrands([]));
    return () => {
      active = false;
    };
  }, []);

  return brands;
}
