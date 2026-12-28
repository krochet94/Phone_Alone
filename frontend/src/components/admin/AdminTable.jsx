import React from "react";
import "./adminTable.css";

// Card-framed table used by All Orders and All Users. Below 576px rows stack
// into cards (see adminTable.css); `columns` are { label, hidden, end }.
const AdminTable = ({ caption, columns, count, total, noun, empty, onClear, children }) => (
  <>
    <p className="admin-count" aria-live="polite">
      Showing {count} of {total} {noun}
    </p>
    <div className="admin-table-wrap">
      <table className="table align-middle admin-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.label} scope="col" className={c.end ? "text-lg-end" : undefined}>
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

export default AdminTable;
