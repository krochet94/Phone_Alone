import React from "react";
import { Link, useLocation } from "react-router";
import { useCatalog } from "../../lib/useCatalog";
import { clearCompare, MAX_COMPARE, removeCompare, useCompareIds } from "./compareStore";
import "./compare.css";

// A bar at the bottom of the screen while phones are picked for comparison.
const CompareTray = () => {
  const ids = useCompareIds();
  const { pathname } = useLocation();
  if (!ids.length || pathname === "/compare" || pathname.startsWith("/admin") || pathname === "/dashboard") return null;
  return <Tray ids={ids} />;
};

const Tray = ({ ids }) => {
  const { products } = useCatalog();
  const picked = ids.map((id) => (products || []).find((p) => p._id === id)).filter(Boolean);
  return (
    <aside className="compare-tray" aria-label="Phones to compare">
      <ul>
        {picked.map((p) => (
          <li key={p._id}>
            <img src={p.images?.[0]?.url || undefined} alt="" width="36" height="45" />
            <span className="d-none d-md-inline">{p.name}</span>
            <button type="button" className="btn-close btn-sm" aria-label={`Remove ${p.name} from compare`} onClick={() => removeCompare(p._id)} />
          </li>
        ))}
      </ul>
      <span className="small text-muted d-none d-sm-inline">
        {ids.length}/{MAX_COMPARE}
      </span>
      <button type="button" className="btn btn-sm btn-link" onClick={clearCompare}>
        Clear
      </button>
      {ids.length > 1 ? (
        <Link to="/compare" className="btn btn-sm btn-primary">
          Compare ({ids.length})
        </Link>
      ) : (
        <span className="small">Pick one more phone</span>
      )}
    </aside>
  );
};

export default CompareTray;
