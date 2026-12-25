import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import MetaData from "../layouts/MetaData";
import { DEMO_LOCKED } from "../../lib/demo";

export const DemoNote = () => (
  <p className="alert alert-info mt-4" role="status">
    {DEMO_LOCKED}
  </p>
);

// Wraps pages that change the account: the demo account gets a note instead.
const NotForDemo = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  if (!user || !user.demo) return children;
  return (
    <div className="container container-fluid">
      <MetaData title="Demo account" />
      <h1 className="mt-5 h2">Demo account</h1>
      <DemoNote />
      <Link to="/me" className="btn btn-primary">
        Back to profile
      </Link>
    </div>
  );
};

export default NotForDemo;
