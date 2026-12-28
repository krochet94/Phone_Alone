import React from "react";

// Clay icons rendered in Blender (design/blender/admin_icons.py). Each file is a
// strip of 9 square frames: frame 0 is the idle icon, frames 1-8 loop while the
// link or button around it is hovered or focused (admin.css). Decorative only.
export const CLAY_ICONS = ["dashboard", "products", "new-product", "orders", "users", "reviews"];

export const clayIconUrl = (name) => `/images/admin/${encodeURIComponent(name)}.webp`;

const ClayIcon = ({ name, className = "" }) => (
  <span
    className={`clay-icon ${className}`.trim()}
    style={{ backgroundImage: `url(${clayIconUrl(name)})` }}
    aria-hidden="true"
  />
);

export default ClayIcon;
