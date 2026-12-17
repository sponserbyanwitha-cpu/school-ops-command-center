import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AdmissionFormLink } from "./admission-form-link";

afterEach(cleanup);

describe("Admission form recipients", () => {
  it("addresses WhatsApp to the selected enquiry with the standalone form link", () => {
    render(<AdmissionFormLink agentName="Anita Desai" phone="+91 98765 43210" />);
    fireEvent.click(screen.getByRole("button", { name: "Send admission form — Anita Desai" }));
    const url = new URL(screen.getByRole("link", { name: "WhatsApp" }).getAttribute("href")!);
    expect(url.pathname).toBe("/919876543210");
    expect(url.searchParams.get("text")).toBe(`Please complete the Skill AI admission form: ${window.location.origin}/skill-ai/apply`);
  });

  it("addresses email to the selected enquiry", () => {
    render(<AdmissionFormLink agentName="Anita Desai" email="anita@example.com" />);
    fireEvent.click(screen.getByRole("button", { name: "Send admission form — Anita Desai" }));
    expect(screen.getByRole("link", { name: "Email" }).getAttribute("href")).toMatch(/^mailto:anita%40example.com\?subject=/);
  });
});