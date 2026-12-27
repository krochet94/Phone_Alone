import React from "react";
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Shipping from "../components/cart/Shipping";
import { axeViolations, renderWithProviders } from "./utils";

const fill = async () => {
  await userEvent.type(screen.getByLabelText("Address"), "1 Test St");
  await userEvent.type(screen.getByLabelText("City"), "Manila");
  await userEvent.type(screen.getByLabelText("Phone No"), "09170000000");
  await userEvent.type(screen.getByLabelText("Postal Code"), "1000");
};

describe("Shipping", () => {
  it("makes the shopper pick a country instead of saving undefined", async () => {
    const { store } = renderWithProviders(<Shipping />, { route: "/shipping" });
    await fill();
    expect(screen.getByLabelText("Country")).toHaveValue("");

    await userEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(screen.getByTestId("location")).toHaveTextContent("/shipping");

    await userEvent.selectOptions(screen.getByLabelText("Country"), "Philippines");
    await userEvent.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByTestId("location")).toHaveTextContent("/order/confirm");
    expect(store.getState().cart.shippingInfo).toMatchObject({ city: "Manila", country: "Philippines" });
  });

  it("prefills the account's default address when this browser has none", () => {
    const shippingInfo = { address: "27 Mabini Street", city: "Makati", postalCode: "1210", phoneNo: "0917", country: "Philippines" };
    renderWithProviders(<Shipping />, {
      route: "/shipping",
      state: { auth: { isAuthenticated: true, user: { name: "Demo", shippingInfo } }, cart: { cartItems: [], shippingInfo: {} } },
    });
    expect(screen.getByLabelText("Address")).toHaveValue("27 Mabini Street");
    expect(screen.getByLabelText("Country")).toHaveValue("Philippines");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWithProviders(<Shipping />, { route: "/shipping" });
    expect(await axeViolations(container)).toEqual([]);
  });
});
