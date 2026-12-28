import React from "react";
import { formatPrice } from "../../lib/format";

// Monthly revenue as plain SVG bars, with the same numbers in a table for
// screen readers.
const RevenueChart = ({ months }) => {
  const max = Math.max(1, ...months.map((m) => m.total));
  const w = 56;
  const h = 160;
  return (
    <figure className="revenue-chart mb-0">
      <figcaption className="h6">Revenue, last {months.length} months</figcaption>
      <svg viewBox={`0 0 ${months.length * w} ${h + 40}`} role="img" aria-hidden="true" focusable="false">
        {months.map((m, i) => {
          const bh = Math.round((m.total / max) * h);
          return (
            <g key={m.key} transform={`translate(${i * w},0)`}>
              <rect x={10} y={h - bh + 14} width={w - 20} height={Math.max(bh, 1)} rx={6} className="revenue-bar" />
              <text x={w / 2} y={h + 32} textAnchor="middle" className="revenue-label">{m.label}</text>
              {m.total > 0 && (
                <text x={w / 2} y={h - bh + 8} textAnchor="middle" className="revenue-value">
                  {m.total >= 1000 ? `${Math.round(m.total / 1000)}k` : Math.round(m.total)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <table className="visually-hidden">
        <caption>Revenue by month</caption>
        <thead>
          <tr><th scope="col">Month</th><th scope="col">Orders</th><th scope="col">Revenue</th></tr>
        </thead>
        <tbody>
          {months.map((m) => (
            <tr key={m.key}><th scope="row">{m.label}</th><td>{m.count}</td><td>{formatPrice(m.total)}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

export default RevenueChart;
