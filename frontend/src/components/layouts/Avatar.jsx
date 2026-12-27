import React from "react";

export const DEFAULT_AVATAR = "/images/default-user_1.jpg";

// An account picture that falls back to the default one when its file is
// missing or fails to load (a deleted upload, an old URL, a slow CDN).
const Avatar = ({ src, alt, className = "rounded-circle", ...rest }) => (
  <img
    src={src || DEFAULT_AVATAR}
    alt={alt}
    className={className}
    onError={(e) => {
      if (!e.currentTarget.src.endsWith(DEFAULT_AVATAR)) e.currentTarget.src = DEFAULT_AVATAR;
    }}
    {...rest}
  />
);

export default Avatar;
