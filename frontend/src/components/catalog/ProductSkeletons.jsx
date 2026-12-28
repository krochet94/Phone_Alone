import React from "react";

// Grey placeholder cards while the catalog loads, so the grid keeps its shape.
const ProductSkeletons = ({ count = 8 }) => (
  <>
    <p className="visually-hidden" role="status">Loading phones</p>
    <ul className="rooms list-unstyled" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="room-cell">
          <div className="room room-skeleton">
            <div className="room-view" />
            <div className="room-tag">
              <span className="skeleton-line w-50" />
              <span className="skeleton-line w-75" />
              <span className="skeleton-line w-25" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  </>
);

export default ProductSkeletons;
