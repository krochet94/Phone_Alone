import React from "react";
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { Route } from "react-router";
import AdminRoute from "../components/route/AdminRoute";
import { isDemoEmail } from "../lib/demo";
import { axeViolations, renderWithProviders } from "./utils";

const admin = (extra) => ({ auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin", ...extra } } });
const routes = (
  <Route element={<AdminRoute />}>
    <Route path="/dashboard" element={<h1>Dashboard</h1>} />
  </Route>
);

describe("read-only demo admin", () => {
  it("opens admin pages with a read-only note", async () => {
    const { container } = renderWithProviders(null, { state: admin({ demoAdmin: true }), route: "/dashboard", routes });
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByText(/Demo admin is read-only/)).toHaveAttribute("role", "status");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("shows no note to a real admin", () => {
    renderWithProviders(null, { state: admin(), route: "/dashboard", routes });
    expect(screen.queryByText(/Demo admin is read-only/)).toBeNull();
  });

  it("treats both demo emails as demo accounts", () => {
    expect(isDemoEmail(" Demo-Admin@PhoneAlone.test ")).toBe(true);
    expect(isDemoEmail("demo@phonealone.test")).toBe(true);
    expect(isDemoEmail("ana@example.test")).toBe(false);
  });
});
