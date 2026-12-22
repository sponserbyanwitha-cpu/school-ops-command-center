import { beforeEach, describe, expect, it } from "vitest";
import { getSalesState, salesActions } from "@/lib/sales-store";

describe("unassigning a lead", () => {
  beforeEach(() => salesActions.reset());

  it("takes the lead off its agent but keeps the lead", () => {
    const before = getSalesState().leads.length;
    salesActions.unassignLead("LD-9001");
    const lead = getSalesState().leads.find((l) => l.id === "LD-9001");
    expect(lead?.agentId).toBeUndefined();
    expect(getSalesState().leads).toHaveLength(before);
    expect(getSalesState().leads.find((l) => l.id === "LD-9004")?.agentId).toBe("AG-101");
  });
});
