import React from "react";
import { Link, NavLink } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartShopping } from "@fortawesome/free-solid-svg-icons";
import Search from "./Search";
import AccountMenu from "./AccountMenu";
import { isAdmin } from "../../lib/roles";
import { logout } from "../../actions/userActions";
import WishlistLink from "../../features/wishlist/WishlistLink";
import DemoChip from "../../features/demo/DemoChip";

const Header = () => {
  const dispatch = useDispatch();
  const { loading, user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);
  const cartCount = cartItems.length;
  // Admins browse view-only: no cart or wishlist, a way back to the dashboard.
  const admin = isAdmin(user);

  const logoutHandler = () => {
    dispatch(logout());
    toast.success("Logged out");
  };

  return (
    <header className="site-header">
      <nav className="container header-inner" aria-label="Main">
        <Link to="/" className="brand" aria-label="PhoneAlone home">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-word" aria-hidden="true">PhoneAlone</span>
        </Link>

        <div className="header-search">
          <Search />
        </div>

        <div className="header-actions">
          <DemoChip />
          {admin ? (
            <NavLink to="/dashboard" className="btn btn-primary btn-sm" id="dashboard_btn">
              Dashboard
            </NavLink>
          ) : (
            <>
              {user && <WishlistLink />}
              <NavLink
                to="/cart"
                className="cart-link"
                aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              >
                <FontAwesomeIcon icon={faCartShopping} aria-hidden="true" />
                <span className="d-none d-sm-inline ms-2" aria-hidden="true">
                  Cart
                </span>
                <span id="cart_count" aria-hidden="true">
                  {cartCount}
                </span>
              </NavLink>
            </>
          )}

          {user ? (
            <AccountMenu user={user} onLogout={logoutHandler} />
          ) : (
            loading === false && (
              <NavLink to="/login" className="btn btn-primary" id="login_btn">
                Log in
              </NavLink>
            )
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
