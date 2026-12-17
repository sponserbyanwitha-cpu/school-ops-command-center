import { describe, expect, it } from "vitest";
import { activeMenuUrl, menu } from "@/components/AppShell";

describe("header menu", () => {
  it("offers Agent Panel from the header menu", () => {
    const entry = menu.find((m) => m.url === "/admission/agent-panel");
    expect(entry?.title).toBe("Agent Panel");
  });

  it("marks Agent Panel, not Admission, on the agent panel page", () => {
    expect(activeMenuUrl("/admission/agent-panel", menu)).toBe("/admission/agent-panel");
  });

  it("marks Admission on its own pages", () => {
    expect(activeMenuUrl("/admission", menu)).toBe("/admission");
    expect(activeMenuUrl("/admission/agents", menu)).toBe("/admission");
  });

  it("marks Dashboard only on the home page", () => {
    expect(activeMenuUrl("/", menu)).toBe("/");
    expect(activeMenuUrl("/finance", menu)).toBe("/finance");
  });
});
