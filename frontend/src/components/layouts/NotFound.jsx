import React from "react";
import { Link } from "react-router";
import MetaData from "./MetaData";
import EmptyState from "./EmptyState";

// Any address the app does not know: the empty studio, with ways back.
const NotFound = () => (
  <div className="container page">
    <MetaData title="Page not found" />
    <EmptyState title="This room is empty" as="h1">
      <p className="text-muted">The page you were looking for is not here (error 404).</p>
      <div className="d-flex gap-2 justify-content-center flex-wrap">
        <Link to="/" className="btn btn-primary">Browse phones</Link>
        <Link to="/find" className="btn btn-outline-primary">Find my phone</Link>
      </div>
    </EmptyState>
  </div>
);

export default NotFound;
