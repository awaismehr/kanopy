import { afterEach, expect, test, vi } from "vitest";
import { formatBudget, formatLabel } from "@/lib/format";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("budgets are whole US dollars", () => {
  expect(formatBudget(48_200_000)).toBe("$48,200,000");
});

test.each(["Pacific/Honolulu", "UTC", "Pacific/Auckland"])(
  "dates do not shift in %s",
  async (timeZone) => {
    // The formatter is created on import, so load it after setting the zone.
    vi.stubEnv("TZ", timeZone);
    vi.resetModules();
    const { formatDate } = await import("@/lib/format");
    expect(formatDate("2026-01-01")).toBe("Jan 1, 2026");
  },
);

test("labels are readable", () => {
  expect(formatLabel("on-hold")).toBe("On hold");
  expect(formatLabel("government")).toBe("Government");
});
