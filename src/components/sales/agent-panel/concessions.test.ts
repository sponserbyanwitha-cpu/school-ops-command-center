import { describe, expect, it } from "vitest";
import { decideConcession } from "./concessions";
import type { AgentConcession } from "./agent-concession";

const request = (id: string): AgentConcession => ({
  id, date: "2026-12-18", studentName: "Asha", applicationNo: "APP-1", course: "Full-Stack",
  totalFees: 50000, type: "Percentage", discount: 10, netPayable: 45000, reason: "Sibling",
  status: "Pending", decidedAt: "",
});

describe("fee concession decisions", () => {
  it("approves only the chosen request", () => {
    const out = decideConcession([request("FC-0001"), request("FC-0002")], "FC-0002", "Approved", "2026-12-18 11:00");
    expect(out.map((r) => r.status)).toEqual(["Pending", "Approved"]);
    expect(out[1].decidedAt).toBe("2026-12-18 11:00");
  });
  it("rejects a request", () => {
    expect(decideConcession([request("FC-0001")], "FC-0001", "Rejected", "x")[0].status).toBe("Rejected");
  });
});
