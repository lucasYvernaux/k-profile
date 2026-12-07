import { z } from "zod";
import { getDayStatus, validateDay } from "@/server/data/day-lock";
import { route } from "@/server/http/route";
import { dateKey } from "@/shared/lib/validation";

export const dynamic = "force-dynamic";

const daySchema = z.object({ date: dateKey });

/** Status of a day: open, validated, closed or future (src/domain/day-lock.ts). */
export const GET = route({ query: daySchema }, async ({ query, userId }) => ({
  date: query.date,
  status: await getDayStatus(userId, query.date),
}));

/** Validates a day for good: its dated inputs can no longer change. */
export const POST = route({ body: daySchema }, async ({ body, userId }) => {
  await validateDay(userId, body.date);
  return { date: body.date, status: "validated" };
});
