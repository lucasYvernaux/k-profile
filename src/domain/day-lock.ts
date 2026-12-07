import { addDays, type DayKey } from "./dates";

/**
 * Day validation: a day can be edited and validated on that day and the next one.
 * Once validated, or once that window has passed, it is frozen for good.
 */
export type DayStatus = "open" | "validated" | "closed" | "future";

export function dayStatus(day: DayKey, today: DayKey, validated: boolean): DayStatus {
  if (validated) return "validated";
  if (day > today) return "future";
  return day >= addDays(today, -1) ? "open" : "closed";
}

export const DAY_STATUS_LABEL: Record<DayStatus, string> = {
  open: "Journée ouverte",
  validated: "Journée validée",
  closed: "Journée close sans validation",
  future: "Journée pas encore commencée",
};
