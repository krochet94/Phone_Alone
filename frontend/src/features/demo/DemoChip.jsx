import React from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { Dropdown } from "react-bootstrap";
import { scopeOf, useTried } from "../../lib/tried";
import { ADMIN_CHECKLIST, CHECKLIST } from "./demoAccounts";
import "./demo.css";

// Header chip for the demo accounts: says the data resets hourly and keeps
// a short "things to try" checklist.
const DemoChip = () => {
  const user = useSelector((state) => state.auth.user);
  const tried = useTried(scopeOf(user));
  if (!user || !(user.demo || user.demoAdmin)) return null;
  const list = user.demoAdmin ? ADMIN_CHECKLIST : CHECKLIST;
  const done = list.filter((c) => tried.includes(c.key)).length;
  return (
    <Dropdown align="end">
      <Dropdown.Toggle className="demo-chip" id="demo_chip">
        Demo <span className="d-none d-lg-inline">· resets hourly</span>
        <span className="demo-chip-count">{done}/{list.length}</span>
      </Dropdown.Toggle>
      <Dropdown.Menu className="demo-menu">
        <p className="px-3 pt-1 mb-2 small text-muted">
          {user.demoAdmin ? "Read-only admin." : "Shared demo shopper."} Everything resets every hour.
        </p>
        <Dropdown.Header>Things to try</Dropdown.Header>
        {list.map((c) => {
          const on = tried.includes(c.key);
          return (
            <Dropdown.Item as={Link} to={c.to} key={c.key} className={on ? "demo-done" : undefined}>
              <span aria-hidden="true" className="me-2">{on ? "✓" : "○"}</span>
              {c.label}
              <span className="visually-hidden">{on ? " (done)" : ""}</span>
            </Dropdown.Item>
          );
        })}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default DemoChip;
