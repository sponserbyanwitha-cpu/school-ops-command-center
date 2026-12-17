import { describe, expect, it } from "vitest";
import { admissionFormUrl, agentPanelData, DEMO_AGENTS } from "./demo-data";

describe("Agent Panel demo data", () => {
  it("provides 10 demo agents when no agents exist", () => {
    const data = agentPanelData([], []);
    expect(data.agents).toHaveLength(10);
    expect(new Set(data.agents.map(a => a.id)).size).toBe(10);
    expect(data.leads).toHaveLength(10);
  });
  it("fills to 10 without replacing existing agents or leads", () => {
    const existing = DEMO_AGENTS.slice(0, 4);
    const data = agentPanelData(existing, []);
    expect(data.agents).toHaveLength(10);
    expect(data.agents.slice(0, 4)).toEqual(existing);
    expect(agentPanelData(DEMO_AGENTS, []).agents).toEqual(DEMO_AGENTS);
  });
  it("shares the Skill AI admission form rather than the agent portal", () => {
    expect(admissionFormUrl("https://school-suite-center.lovable.app")).toBe("https://school-suite-center.lovable.app/skill-ai/apply");
  });
});