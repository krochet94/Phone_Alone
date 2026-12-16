import React from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import axe from "axe-core";
import { makeStore } from "../store";

// Shows the current path so tests can assert on navigation.
export const LocationProbe = () => {
  const { pathname } = useLocation();
  return <output data-testid="location">{pathname}</output>;
};

/**
 * Render a component inside a fresh Redux store and a memory router.
 * `routes` lets a test mount several pages (for redirects); otherwise
 * `ui` is rendered at `path`.
 */
export function renderWithProviders(
  ui,
  { state, route = "/", path = "*", routes, store = makeStore(state) } = {}
) {
  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>{routes ?? <Route path={path} element={ui} />}</Routes>
        <LocationProbe />
      </MemoryRouter>
    </Provider>
  );
  return { store, ...result };
}

// jsdom has no layout engine, so colour contrast is checked in the browser, not here.
export async function axeViolations(container) {
  const results = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`);
}

export const phone = (overrides = {}) => ({
  _id: "p1",
  name: "Galaxy S21",
  brand: "Samsung",
  price: 899,
  rating: 4.5,
  numOfReviews: 2,
  stock: 5,
  images: [{ url: "/images/galaxy.png" }],
  ...overrides,
});
