import React from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { selectSavedIds, toggleWishlist } from "./wishlistSlice";
import { markTried } from "../../lib/tried";
import { isAdmin } from "../../lib/roles";
import "./wishlist.css";

// Heart button: saves a phone to (or removes it from) the shopper's wishlist.
// Guests get a toast with a link to log in.
const WishlistToggle = ({ product, className = "card-action", withText = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const on = useSelector(selectSavedIds).includes(product._id);

  if (isAdmin(user)) return null;

  const click = async (e) => {
    e.preventDefault();
    if (!user) {
      toast("Log in to save phones to your wishlist", {
        action: { label: "Log in", onClick: () => navigate("/login") },
      });
      return;
    }
    const result = await dispatch(toggleWishlist(product));
    if (result.error) toast.error(result.payload || "Could not update your wishlist");
    else if (!on) markTried("wishlist");
  };

  return (
    <button
      type="button"
      className={`${className} wishlist-toggle`}
      aria-pressed={on}
      aria-label={withText ? undefined : `Save ${product.name}`}
      title={on ? "Remove from wishlist" : "Save to wishlist"}
      onClick={click}
    >
      <FontAwesomeIcon icon={faHeart} aria-hidden="true" />
      {withText && <span className="ms-2">{on ? "Saved" : "Save"}</span>}
    </button>
  );
};

export default WishlistToggle;
