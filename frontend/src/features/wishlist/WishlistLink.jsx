import React from "react";
import { NavLink } from "react-router";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { selectSavedIds } from "./wishlistSlice";
import "./wishlist.css";

// Header heart with the number of saved phones (signed-in shoppers only).
const WishlistLink = () => {
  const count = useSelector(selectSavedIds).length;
  return (
    <NavLink
      to="/wishlist"
      className="cart-link wishlist-link"
      aria-label={`Wishlist, ${count} saved ${count === 1 ? "phone" : "phones"}`}
    >
      <FontAwesomeIcon icon={faHeart} aria-hidden="true" />
      {count > 0 && (
        <span className="wishlist-count" aria-hidden="true">
          {count}
        </span>
      )}
    </NavLink>
  );
};

export default WishlistLink;
