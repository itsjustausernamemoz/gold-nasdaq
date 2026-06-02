import { getWindhoekNow, utcToWindhoek } from "../timezone/windhoekClock";
import type { EconomicEvent } from "../../types/calendar.types";
import type { LockoutResult } from "../../types/signal.types";

const PRE_LOCKOUT_MINS  = 15;
const POST_LOCKOUT_MINS = 30;

export function evaluateLockout(events: EconomicEvent[]): LockoutResult {
  const now = getWindhoekNow();
  const nowMs = now.getTime();

  const highImpact = events.filter(e => e.impact === "HIGH");

  for (const event of highImpact) {
    const eventTime = utcToWindhoek(event.utcTimestamp).getTime();
    const diffMins  = (eventTime - nowMs) / 60_000; // negative = past

    const inPreWindow  = diffMins > 0 && diffMins <= PRE_LOCKOUT_MINS;
    const inPostWindow = diffMins < 0 && Math.abs(diffMins) <= POST_LOCKOUT_MINS;

    if (inPreWindow || inPostWindow) {
      const minutesUntilClear = inPreWindow
        ? Math.ceil(diffMins + POST_LOCKOUT_MINS)
        : Math.ceil(POST_LOCKOUT_MINS - Math.abs(diffMins));

      return { isLocked: true, triggerEvent: event, minutesUntilClear };
    }
  }

  return { isLocked: false, triggerEvent: null, minutesUntilClear: 0 };
}
