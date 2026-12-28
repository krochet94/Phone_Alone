import React from "react";
import { Link, NavLink } from "react-router";
import { Dropdown } from "react-bootstrap";
import Avatar from "./Avatar";
import { isAdmin } from "../../lib/roles";

const SHOPPER_LINKS = [
  { to: "/me", label: "Profile" },
  { to: "/orders/me", label: "Orders" },
  { to: "/wishlist", label: "Wishlist" },
];

// Admins get the admin pages instead of the shopper's own pages.
const ADMIN_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/reviews", label: "Reviews" },
];

// The signed-in user's menu in the header.
const AccountMenu = ({ user, onLogout }) => {
  const links = isAdmin(user) ? ADMIN_LINKS : SHOPPER_LINKS;
  return (
    <Dropdown align="end">
      <Dropdown.Toggle className="dropdown-toggle-prof" id="user_menu">
        <Avatar src={user.avatar?.url} alt="" className="avatar-nav rounded-circle" />
        <span className="d-none d-md-inline">{user.name}</span>
        <span className="visually-hidden d-md-none">Account menu for {user.name}</span>
      </Dropdown.Toggle>
      <Dropdown.Menu>
        {links.map((link) => (
          <Dropdown.Item as={NavLink} to={link.to} key={link.to} end>
            {link.label}
          </Dropdown.Item>
        ))}
        <Dropdown.Divider />
        <Dropdown.Item as={Link} to="/" className="text-danger" onClick={onLogout}>
          Log out
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default AccountMenu;
