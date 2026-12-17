import { describe, expect, it } from "vitest";
import { countLeaveDays } from "../data";

describe("leave request days", () => {
  it("counts both the first and the last day", () => {
    expect(countLeaveDays("2026-12-21", "2026-12-21")).toBe(1);
    expect(countLeaveDays("2026-12-21", "2026-12-23")).toBe(3);
    expect(countLeaveDays("2026-12-30", "2027-01-02")).toBe(4);
  });

  it("rejects a range that ends before it starts or has a missing date", () => {
    expect(countLeaveDays("2026-12-23", "2026-12-21")).toBe(0);
    expect(countLeaveDays("", "2026-12-21")).toBe(0);
  });
});
