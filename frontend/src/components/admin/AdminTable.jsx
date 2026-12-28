import React from "react";
import "./adminTable.css";

// Card-framed table used by All Orders, All Users and All Products.
// `columns` are { label, hidden, end }. Stacked tables turn each row into a
// card below 768px (see adminTable.css); with stacked={false} the table keeps
// its columns and scrolls sideways, and `className` adds its own width rules.
const AdminTable = ({ caption, columns, count, total, noun, empty, onClear, stacked = true, className, children }) => {
  const tableClass = ["table align-middle admin-table", stacked && "is-stacked", className].filter(Boolean).join(" ");
  const endClass = stacked ? "text-lg-end" : "text-end";
  return (
    <>
      <p className="admin-count" aria-live="polite">
        Showing {count} of {total} {noun}
      </p>
      <div className="admin-table-wrap">
        <table className={tableClass}>
          <caption className="visually-hidden">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.label} scope="col" className={c.end ? endClass : undefined}>
                  {c.hidden ? <span className="visually-hidden">{c.label}</span> : c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
        {count === 0 && (
          <div className="admin-empty">
            <p className="mb-2">{empty}</p>
            {total > 0 && (
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={onClear}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default AdminTable;
