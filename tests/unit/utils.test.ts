import { describe, expect, it } from "vitest";
import {
  calculateStreak,
  calculateTaskProgress,
  safeJsonParse,
  stripJsonFence,
  truncate,
} from "../../src/lib/utils";

describe("learning progress helpers", () => {
  it("computes task progress from equal-weight stages", () => {
    expect(
      calculateTaskProgress([
        { status: "completed" },
        { status: "in_progress" },
        { status: "pending" },
        { status: "completed" },
      ]),
    ).toBe(50);
    expect(calculateTaskProgress([])).toBe(0);
  });

  it("counts a streak only when days are consecutive", () => {
    expect(
      calculateStreak(
        ["2026-12-05", "2026-12-04", "2026-12-03", "2026-12-01"],
        "2026-12-05",
      ),
    ).toBe(3);
    expect(
      calculateStreak(["2026-12-05", "2026-12-03"], "2026-12-05"),
    ).toBe(1);
    expect(calculateStreak(["2026-12-03"], "2026-12-05")).toBe(0);
  });

  it("parses JSON returned in markdown fences", () => {
    expect(stripJsonFence('```json\n{"ok":true}\n```')).toBe('{"ok":true}');
    expect(safeJsonParse<{ ok: boolean }>('```json\n{"ok":true}\n```')).toEqual({
      ok: true,
    });
    expect(safeJsonParse("{broken")).toBeNull();
  });

  it("truncates long text without changing short text", () => {
    expect(truncate("short", 10)).toBe("short");
    expect(truncate("a long sentence", 6)).toBe("a long…");
  });
});
