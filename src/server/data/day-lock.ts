import "server-only";
import { and, eq } from "drizzle-orm";
import { addDays, toDayKey, type DayKey } from "@/domain/dates";
import { dayStatus, type DayStatus } from "@/domain/day-lock";
import { getDb } from "../db/client";
import { dayValidation, userProfile } from "../db/schema";
import { dayLocked } from "../http/errors";

/** Today in the user's profile time zone, the same clock as the "Aujourd'hui" page. */
async function todayFor(userId: string): Promise<DayKey> {
  const profile = await getDb().query.userProfile.findFirst({
    columns: { timeZone: true },
    where: eq(userProfile.userId, userId),
  });
  return toDayKey(new Date(), profile?.timeZone);
}

async function isValidated(userId: string, day: DayKey): Promise<boolean> {
  const row = await getDb().query.dayValidation.findFirst({
    columns: { day: true },
    where: and(eq(dayValidation.userId, userId), eq(dayValidation.day, day)),
  });
  return Boolean(row);
}

export async function getDayStatus(userId: string, day: DayKey): Promise<DayStatus> {
  const [today, validated] = await Promise.all([todayFor(userId), isValidated(userId, day)]);
  return dayStatus(day, today, validated);
}

/** Every dated write calls this first: a validated or closed day is read-only. */
export async function assertDayOpen(userId: string, day: DayKey): Promise<void> {
  if ((await getDayStatus(userId, day)) !== "open") throw dayLocked();
}

export async function validateDay(userId: string, day: DayKey): Promise<void> {
  await assertDayOpen(userId, day);
  await getDb().insert(dayValidation).values({ userId, day }).onConflictDoNothing();
}

/** Status of today and yesterday, the only days that can still be validated. */
export async function recentDayStatuses(userId: string, today: DayKey) {
  const yesterday = addDays(today, -1);
  const [todayStatus, yesterdayStatus] = await Promise.all([
    getDayStatus(userId, today),
    getDayStatus(userId, yesterday),
  ]);
  return { today: todayStatus, yesterday: { day: yesterday, status: yesterdayStatus } };
}
