import React from "react";
import { Link, NavLink } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Dropdown } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartShopping } from "@fortawesome/free-solid-svg-icons";
import Search from "./Search";
import Avatar from "./Avatar";
import { logout } from "../../actions/userActions";
import WishlistLink from "../../features/wishlist/WishlistLink";
import DemoChip from "../../features/demo/DemoChip";

const Header = () => {
  const dispatch = useDispatch();
  const { loading, user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);
  const cartCount = cartItems.length;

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

          {user ? (
            <Dropdown align="end">
              <Dropdown.Toggle className="dropdown-toggle-prof" id="user_menu">
                <Avatar src={user.avatar?.url} alt="" className="avatar-nav rounded-circle" />
                <span className="d-none d-md-inline">{user.name}</span>
                <span className="visually-hidden d-md-none">Account menu for {user.name}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {user.role === "admin" && (
                  <Dropdown.Item as={NavLink} to="/dashboard">
                    Dashboard
                  </Dropdown.Item>
                )}
                <Dropdown.Item as={NavLink} to="/me">
                  Profile
                </Dropdown.Item>
                <Dropdown.Item as={NavLink} to="/orders/me">
                  Orders
                </Dropdown.Item>
                <Dropdown.Item as={NavLink} to="/wishlist">
                  Wishlist
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item as={Link} to="/" className="text-danger" onClick={logoutHandler}>
                  Log out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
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
