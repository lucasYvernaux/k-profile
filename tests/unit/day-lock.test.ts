import { describe, expect, it } from "vitest";
import { dayStatus } from "@/domain/day-lock";

const TODAY = "2026-03-01";

describe("dayStatus", () => {
  it("keeps today and yesterday open until validated", () => {
    expect(dayStatus(TODAY, TODAY, false)).toBe("open");
    expect(dayStatus("2026-02-28", TODAY, false)).toBe("open");
  });

  it("closes a day left unvalidated once the next day is over", () => {
    expect(dayStatus("2026-02-27", TODAY, false)).toBe("closed");
  });

  it("freezes a validated day, even inside the window", () => {
    expect(dayStatus(TODAY, TODAY, true)).toBe("validated");
    expect(dayStatus("2026-02-20", TODAY, true)).toBe("validated");
  });

  it("refuses days that have not started", () => {
    expect(dayStatus("2026-03-02", TODAY, false)).toBe("future");
  });
});
