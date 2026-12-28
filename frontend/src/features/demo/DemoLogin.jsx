import React from "react";
import { useDispatch } from "react-redux";
import { login } from "../../actions/userActions";
import { DEMO_ACCOUNTS, demoLoginEnabled, demoPassword } from "./demoAccounts";
import "./demo.css";

// "Try it" buttons that sign in to the shared demo accounts in one click.
const DemoLogin = () => {
  const dispatch = useDispatch();
  if (!demoLoginEnabled()) return null;
  return (
    <section className="demo-login" aria-labelledby="demo_login_heading">
      <h2 id="demo_login_heading" className="h6 mb-2">No account? Try a demo</h2>
      <div className="demo-login-buttons">
        {DEMO_ACCOUNTS.map((a) => (
          <button key={a.key} type="button" className="btn btn-outline-primary" onClick={() => dispatch(login(a.email, demoPassword()))}>
            <strong className="d-block">{a.label}</strong>
            <small>{a.hint}</small>
          </button>
        ))}
      </div>
      <p className="small text-muted mt-2 mb-0">Demo data resets every hour. Changes to the demo profile are off.</p>
    </section>
  );
};

export default DemoLogin;
