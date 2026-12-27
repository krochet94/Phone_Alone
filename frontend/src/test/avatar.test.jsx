import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Avatar, { DEFAULT_AVATAR } from "../components/layouts/Avatar";

describe("Avatar", () => {
  it("falls back to the default picture when the file fails to load", () => {
    render(<Avatar src="/images/avatars/missing.webp" alt="Ana" />);
    const img = screen.getByRole("img", { name: "Ana" });
    fireEvent.error(img);
    expect(img.getAttribute("src")).toContain(DEFAULT_AVATAR);
  });

  it("uses the default picture when there is no url", () => {
    render(<Avatar alt="Ana" />);
    expect(screen.getByRole("img", { name: "Ana" })).toHaveAttribute("src", DEFAULT_AVATAR);
  });
});
