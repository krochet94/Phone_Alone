import React from "react";
import { useCatalog } from "../../lib/useCatalog";
import Product from "./Product";
import { relatedPhones } from "./related";

// "You might also like": up to four phones from the catalog summary.
const RelatedPhones = ({ product }) => {
  const { products } = useCatalog();
  const related = relatedPhones(product, products || []);
  if (!related.length) return null;
  return (
    <section className="mt-5" aria-labelledby="related_heading">
      <h2 id="related_heading" className="h4 mb-3">You might also like</h2>
      <ul className="rooms rooms-related list-unstyled">
        {related.map((p) => (
          <Product key={p._id} product={p} />
        ))}
      </ul>
    </section>
  );
};

export default RelatedPhones;
