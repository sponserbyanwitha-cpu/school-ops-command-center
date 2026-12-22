// @ts-nocheck — the imported suite predates this template's stricter type checks
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const navigate = vi.hoisted(() => vi.fn());

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    useNavigate: () => navigate,
    useParams: () => ({ id: "AG-101" }),
    Link: ({ children, to }: { children?: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
  };
});

import { AgentsIndex } from "@/routes/admission.agents.index";
import { AgentDetail } from "@/routes/admission.agents.$id";
import { salesActions } from "@/lib/sales-store";

describe("Admission agents directory", () => {
  beforeEach(() => {
    navigate.mockClear();
    window.localStorage.clear();
  });

  const agentRow = () => screen.getByText("Aanya Kapoor").closest("tr");
  const backdrop = () => screen.getByText("Agent quick view").closest("aside")?.parentElement;

  it("opens the quick view on a double click", () => {
    render(<AgentsIndex />);
    fireEvent.doubleClick(agentRow());
    expect(screen.getByText("Agent quick view")).toBeInTheDocument();
  });

  it("requires choosing an agent before uploading leads", () => {
    render(<AgentsIndex />);
    fireEvent.click(screen.getByRole("button", { name: "Upload Lead", exact: true }));
    expect(screen.getByRole("button", { name: "Upload CSV", exact: true })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Assign to agent"), { target: { value: "AG-101" } });
    expect(screen.getByRole("button", { name: "Upload CSV", exact: true })).toBeEnabled();
  });

  it("imports a CSV into the agent chosen in the directory", async () => {
    const upload = vi.spyOn(salesActions, "uploadLeads").mockImplementation(() => {});
    try {
      render(<AgentsIndex />);
      fireEvent.click(screen.getByRole("button", { name: "Upload Lead", exact: true }));
      fireEvent.change(screen.getByLabelText("Assign to agent"), { target: { value: "AG-101" } });
      fireEvent.change(screen.getByLabelText("Lead CSV file"), {
        target: { files: [new File(["name,phone,email,source,interest,value\nTest Lead,123,test@example.com,Referral,Grade 5,50000"], "leads.csv", { type: "text/csv" })] },
      });
      expect(upload).not.toHaveBeenCalled();
      await waitFor(() => expect(screen.getByRole("button", { name: "Save", exact: true })).toBeEnabled());
      fireEvent.click(screen.getByRole("button", { name: "Save", exact: true }));
      await waitFor(() => expect(upload).toHaveBeenCalledWith([
        { name: "Test Lead", phone: "123", email: "test@example.com", source: "Referral", interest: "Grade 5", value: 50000 },
      ], "AG-101"));
    } finally {
      upload.mockRestore();
    }
  });

  it("keeps the Add agent pop-up open when the area outside it is clicked", () => {
    render(<AgentsIndex />);
    fireEvent.click(screen.getByRole("button", { name: "Add agent" }));
    const popup = screen.getByRole("dialog", { name: "Add new agent" });
    fireEvent.click(popup.parentElement);
    expect(screen.getByRole("dialog", { name: "Add new agent" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog", { name: "Add new agent" })).not.toBeInTheDocument();
  });

  it("closes the Upload Lead pop-up on Cancel without uploading", () => {
    const upload = vi.spyOn(salesActions, "uploadLeads").mockImplementation(() => {});
    try {
      render(<AgentsIndex />);
      fireEvent.click(screen.getByRole("button", { name: "Upload Lead", exact: true }));
      fireEvent.click(screen.getByRole("button", { name: "Cancel", exact: true }));
      expect(screen.queryByLabelText("Assign to agent")).not.toBeInTheDocument();
      expect(upload).not.toHaveBeenCalled();
    } finally {
      upload.mockRestore();
    }
  });

  it("unassigns a lead from the quick view and lets it be assigned again", () => {
    salesActions.reset();
    render(<AgentsIndex />);
    fireEvent.click(agentRow());
    fireEvent.click(screen.getByRole("button", { name: "Unassign Rajesh Iyer" }));
    expect(screen.queryByRole("button", { name: "Unassign Rajesh Iyer" })).not.toBeInTheDocument();
    expect(screen.getByText("Unassigned leads (1)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Assign Rajesh Iyer" }));
    expect(screen.getByRole("button", { name: "Unassign Rajesh Iyer" })).toBeInTheDocument();
  });

  it("opens the quick view on a single click", () => {
    render(<AgentsIndex />);
    fireEvent.click(agentRow());
    expect(screen.getByText("Agent quick view")).toBeInTheDocument();
  });

  it("does not leave the directory when a row is double clicked", () => {
    render(<AgentsIndex />);
    fireEvent.doubleClick(agentRow());
    expect(navigate).not.toHaveBeenCalled();
  });

  it("keeps the quick view open when the backdrop is clicked straight after opening", () => {
    vi.useFakeTimers();
    try {
      render(<AgentsIndex />);
      fireEvent.click(agentRow());
      fireEvent.click(backdrop());
      expect(screen.getByText("Agent quick view")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("closes the quick view when the backdrop is clicked after the gesture", () => {
    vi.useFakeTimers();
    try {
      render(<AgentsIndex />);
      fireEvent.click(agentRow());
      vi.advanceTimersByTime(500);
      fireEvent.click(backdrop());
      expect(screen.queryByText("Agent quick view")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Admission agent detail page", () => {
  beforeEach(() => {
    navigate.mockClear();
    window.localStorage.clear();
  });

  const card = () => screen.getByTitle("Open quick view");

  it("opens the quick view when the agent card is clicked", () => {
    render(<AgentDetail />);
    fireEvent.click(card());
    expect(screen.getByText("Agent quick view")).toBeInTheDocument();
  });

  it("keeps the quick view open when the backdrop is clicked straight after opening", () => {
    vi.useFakeTimers();
    try {
      render(<AgentDetail />);
      fireEvent.click(card());
      fireEvent.click(screen.getByText("Agent quick view").closest("aside")?.parentElement);
      expect(screen.getByText("Agent quick view")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("hides the full analysis button because the report is already open", () => {
    render(<AgentDetail />);
    fireEvent.click(card());
    expect(screen.queryByText("Open full analysis")).not.toBeInTheDocument();
  });
});
