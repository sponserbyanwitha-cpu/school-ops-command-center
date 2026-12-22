// @ts-nocheck — the admissions model it builds on is untyped imported code
import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AdmissionsProvider } from "@/components/sales/admissions/context";
import { ReceivedApplications } from "@/components/sales/admissions/applications";
import { INITIAL, blankDossier, createApplication } from "@/components/sales/admissions/model";

describe("Received applications", () => {
  beforeEach(() => window.localStorage.clear());

  const show = () => render(<AdmissionsProvider><ReceivedApplications /></AdmissionsProvider>);

  it("says so when nothing has been received", async () => {
    show();
    expect(await screen.findByText(/No applications received yet/)).toBeInTheDocument();
  });

  it("lists a submitted form and opens it", async () => {
    const app = createApplication({ ...blankDossier(), name: "Aarav Sharma", mobile: "+91 98765 43210" }, 0);
    window.localStorage.setItem("app_state:edusphere.sales.skill-ai.v1", JSON.stringify({ ...INITIAL, applications: [app] }));
    show();
    expect(await screen.findByText("Received applications (1)")).toBeInTheDocument();
    expect(screen.getByText("Submitted")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "View application of Aarav Sharma" }));
    expect(await screen.findByText("APPLICATION FORM")).toBeInTheDocument();
  });
});
