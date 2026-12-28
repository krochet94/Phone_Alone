import React from "react";
import { Link, useLocation } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAnglesLeft,
  faAnglesRight,
  faBoxOpen,
  faChartPie,
  faMobileScreen,
  faStar,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { BADGE_TEXT, NAV_ITEMS, activeIndex } from "./adminNav";

const ICONS = {
  dashboard: faChartPie,
  products: faMobileScreen,
  orders: faBoxOpen,
  users: faUsers,
  reviews: faStar,
};

// The admin menu: a column on desktop (folds to icons), a tab row on phones.
const Sidebar = ({ collapsed, onToggle, badges = {} }) => {
  const { pathname } = useLocation();
  const active = activeIndex(pathname);
  return (
    <nav className="admin-nav" aria-label="Admin">
      <button
        type="button"
        className="admin-nav-toggle"
        aria-expanded={!collapsed}
        aria-controls="admin_nav_list"
        aria-label={collapsed ? "Expand admin menu" : "Collapse admin menu"}
        onClick={onToggle}
      >
        <FontAwesomeIcon icon={collapsed ? faAnglesRight : faAnglesLeft} />
      </button>
      <div className="admin-nav-track" style={{ "--active": Math.max(active, 0) }}>
        {active >= 0 && <span className="admin-nav-marker" aria-hidden="true" />}
        <ul id="admin_nav_list" className="admin-nav-list">
          {NAV_ITEMS.map((item, i) => {
            const count = badges[item.key] || 0;
            const note = count ? BADGE_TEXT[item.key](count) : "";
            return (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className={`admin-nav-link${i === active ? " active" : ""}`}
                  aria-current={i === active ? "page" : undefined}
                  title={collapsed ? [item.label, note].filter(Boolean).join(": ") : note || undefined}
                >
                  <span className="admin-nav-icon" aria-hidden="true">
                    <FontAwesomeIcon icon={ICONS[item.key]} />
                  </span>
                  <span className="admin-nav-label">{item.label}</span>
                  {count > 0 && (
                    <>
                      <span className="admin-nav-badge" aria-hidden="true">{count}</span>
                      <span className="visually-hidden">, {note}</span>
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

export default Sidebar;
