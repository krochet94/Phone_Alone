import React from "react";
import { Link } from "react-router";
import MetaData from "../../components/layouts/MetaData";
import Loader from "../../components/layouts/Loader";
import EmptyState from "../../components/layouts/EmptyState";
import Rating from "../../components/layouts/Rating";
import { formatPrice } from "../../lib/format";
import { roomStyle } from "../../lib/room";
import { SPEC_GROUPS, specText, winners } from "../../lib/specs";
import { useCatalog } from "../../lib/useCatalog";
import { removeCompare, useCompareIds } from "./compareStore";
import { useMarkTried } from "../../lib/tried";
import "./compare.css";

const Row = ({ label, cells, win = [] }) => (
  <tr>
    <th scope="row">{label}</th>
    {cells.map((c, i) => (
      <td key={i} className={win.includes(i) ? "best" : undefined}>
        {c}
        {win.includes(i) && <span className="visually-hidden"> (best)</span>}
      </td>
    ))}
  </tr>
);

const ComparePage = () => {
  const ids = useCompareIds();
  const { products } = useCatalog();
  const picked = ids.map((id) => (products || []).find((p) => p._id === id)).filter(Boolean);
  useMarkTried("compare", picked.length > 1);
  if (products === null) return <Loader />;

  if (picked.length < 2) {
    return (
      <div className="page-wide">
        <MetaData title="Compare phones" />
        <h1>Compare phones</h1>
        <EmptyState title="Pick at least two phones">
          <p className="text-muted">Use the compare button on any phone in the catalog (up to three).</p>
          <Link to="/" className="btn btn-primary">Browse phones</Link>
        </EmptyState>
      </div>
    );
  }

  const prices = picked.map((p) => p.price);
  return (
    <div className="page-wide">
      <MetaData title="Compare phones" />
      <h1>Compare phones</h1>
      <p className="text-muted">Best values are highlighted. Specs are approximate.</p>
      <div className="table-responsive">
        <table className="table compare-table">
          <thead>
            <tr>
              <td />
              {picked.map((p) => (
                <th key={p._id} scope="col" style={roomStyle(p)} className="compare-head">
                  <img src={p.images?.[0]?.url || undefined} alt="" width="120" height="150" />
                  <Link to={`/product/${p._id}`} className="d-block fw-semibold">{p.name}</Link>
                  <button type="button" className="btn btn-sm btn-link" onClick={() => removeCompare(p._id)}>
                    Remove<span className="visually-hidden"> {p.name}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label="Price" cells={picked.map((p) => formatPrice(p.price))} win={winners(prices, "low")} />
            <Row label="Rating" cells={picked.map((p) => <Rating key={p._id} value={p.rating} reviews={p.numOfReviews} />)} win={winners(picked.map((p) => p.rating), "high")} />
            {SPEC_GROUPS.map((group) => (
              <React.Fragment key={group.title}>
                <tr className="compare-group">
                  <th colSpan={picked.length + 1} scope="colgroup">{group.title}</th>
                </tr>
                {group.specs.map((spec) => (
                  <Row
                    key={spec.key}
                    label={spec.label}
                    cells={picked.map((p) => specText(spec, p.specs))}
                    win={winners(picked.map((p) => spec.value(p.specs || {})), spec.better)}
                  />
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparePage;
