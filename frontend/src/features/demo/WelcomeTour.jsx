import React, { useState } from "react";
import { Link, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { isAdmin } from "../../lib/roles";
import { demoLoginEnabled } from "./demoAccounts";
import "./demo.css";

const KEY = "welcomeSeen";
const STEPS = [
  { title: "Welcome to PhoneAlone", body: "A portfolio demo store: every phone gets its own room. Nothing ships and no card is charged." },
  { title: "Compare, save, spin", body: "Use the heart and compare buttons on any card. Seeded phones also turn in 360° on their page." },
  { title: "Not sure what to pick?", body: "Answer four questions and get your three best matches.", link: { to: "/find", label: "Find my phone" } },
  { title: "See the logged-in side", body: "Sign in to the demo shopper or the read-only admin in one click.", link: { to: "/login", label: "Try a demo account" }, needsDemo: true },
];

const seen = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
};

// A small first-visit tour on the catalog page; dismissed for good once closed.
const WelcomeTour = () => {
  const { pathname } = useLocation();
  const user = useSelector((state) => state.auth.user);
  const [open, setOpen] = useState(() => !seen());
  const [step, setStep] = useState(0);
  const steps = STEPS.filter((s) => !s.needsDemo || (demoLoginEnabled() && !user));
  // Shopper tips only: admins browse the storefront view-only.
  if (!open || pathname !== "/" || !steps.length || isAdmin(user)) return null;

  const close = () => {
    localStorage.setItem(KEY, "1");
    setOpen(false);
  };
  const current = steps[Math.min(step, steps.length - 1)];
  const last = step >= steps.length - 1;
  return (
    <aside className="welcome-tour" aria-labelledby="tour_title">
      <p className="small text-muted mb-1">Tip {step + 1} of {steps.length}</p>
      <h2 id="tour_title" className="h6">{current.title}</h2>
      <p className="small mb-2">{current.body}</p>
      {current.link && (
        <Link to={current.link.to} className="small fw-semibold d-inline-block mb-2" onClick={close}>
          {current.link.label}
        </Link>
      )}
      <div className="d-flex justify-content-between gap-2">
        <button type="button" className="btn btn-link btn-sm p-0" onClick={close}>
          {last ? "Close" : "Skip tour"}
        </button>
        {!last && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setStep(step + 1)}>
            Next
          </button>
        )}
      </div>
    </aside>
  );
};

export default WelcomeTour;
