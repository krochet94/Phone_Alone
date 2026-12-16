import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import Rating from "../components/layouts/Rating";
import QuantityStepper from "../components/layouts/QuantityStepper";
import CheckoutSteps from "../components/cart/CheckoutSteps";
import StarPicker from "../components/review/StarPicker";
import { formatPrice, plural } from "../lib/format";
import { axeViolations } from "./utils";

describe("format helpers", () => {
  it("formats prices as US dollars", () => {
    expect(formatPrice(1299)).toBe("$1,299.00");
    expect(formatPrice("12.5")).toBe("$12.50");
    expect(formatPrice(undefined)).toBe("$0.00");
  });

  it("pluralises counts", () => {
    expect(plural(1, "review")).toBe("1 review");
    expect(plural(0, "review")).toBe("0 reviews");
    expect(plural(3, "item")).toBe("3 items");
  });
});

describe("Rating", () => {
  it("gives screen readers the score out of 5", () => {
    render(<Rating value={4.25} reviews={1} />);
    expect(screen.getByRole("img", { name: "Rated 4.3 out of 5" })).toBeInTheDocument();
    expect(screen.getByText("(1 review)")).toBeInTheDocument();
  });

  it("fills the stars in proportion to a 0-5 rating", () => {
    const { container } = render(<Rating value={5} />);
    expect(container.querySelector(".rating-inner")).toHaveStyle({ width: "100%" });
  });

  it("clamps bad values", () => {
    render(<Rating value={12} />);
    expect(screen.getByRole("img", { name: "Rated 5 out of 5" })).toBeInTheDocument();
  });
});

describe("QuantityStepper", () => {
  it("uses real buttons and stops at the limits", async () => {
    const onIncrease = vi.fn();
    const onDecrease = vi.fn();
    render(<QuantityStepper value={1} max={2} onIncrease={onIncrease} onDecrease={onDecrease} />);

    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(onIncrease).toHaveBeenCalledTimes(1);
    expect(onDecrease).not.toHaveBeenCalled();
  });

  it("disables increase at the stock limit", () => {
    render(<QuantityStepper value={2} max={2} onIncrease={() => {}} onDecrease={() => {}} />);
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeEnabled();
  });
});

describe("CheckoutSteps", () => {
  it("marks the current step and links back to earlier ones", async () => {
    const { container } = render(
      <MemoryRouter>
        <CheckoutSteps shipping confirmOrder />
      </MemoryRouter>
    );

    expect(screen.getByRole("navigation", { name: "Checkout progress" })).toBeInTheDocument();
    expect(screen.getByText("Confirm order")).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("link", { name: "Shipping" })).toHaveAttribute("href", "/shipping");
    expect(screen.queryByRole("link", { name: "Payment" })).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("links to the confirm page by its real path", () => {
    render(
      <MemoryRouter>
        <CheckoutSteps shipping confirmOrder payment />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Confirm order" })).toHaveAttribute("href", "/order/confirm");
  });
});

describe("StarPicker", () => {
  it("is a labelled radio group that reports the chosen star", async () => {
    const onChange = vi.fn();
    const { container } = render(<StarPicker value={0} onChange={onChange} />);

    expect(screen.getAllByRole("radio")).toHaveLength(5);
    await userEvent.click(screen.getByRole("radio", { name: "4 stars" }));
    expect(onChange).toHaveBeenCalledWith(4);
    expect(await axeViolations(container)).toEqual([]);
  });
});
