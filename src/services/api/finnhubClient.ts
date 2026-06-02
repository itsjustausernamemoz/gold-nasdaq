import { getCached, setCache } from "../cache/sessionStorageCache";
import type { EconomicEvent, ImpactLevel } from "../../types/calendar.types";
import { canMakeRequest, recordRequest } from "../cache/requestBudget";
import { format } from "date-fns";

const BASE = "https://finnhub.io/api/v1";
const CALENDAR_TTL = 30 * 60 * 1000; // 30 minutes

export async function fetchEconomicCalendar(
  apiKey: string
): Promise<EconomicEvent[]> {
  if (!apiKey) throw new Error("Finnhub API Key is required");

  const cacheKey = "finnhub_economic_calendar";
  const cached = getCached<EconomicEvent[]>(cacheKey);
  if (cached) return cached;

  if (!canMakeRequest("finnhub")) {
    throw new Error("Finnhub request budget exhausted");
  }

  // Fetch for today
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const url = `${BASE}/calendar/economic?from=${todayStr}&to=${todayStr}&token=${apiKey}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    recordRequest("finnhub");
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    const events: EconomicEvent[] = (json.economicCalendar || []).map((e: any, index: number) => {
      // Time is returned in UTC string like "2024-05-15 12:30:00"
      const dateStr = e.time.replace(" ", "T") + "Z"; // convert to ISO
      const timestamp = new Date(dateStr).getTime() || Date.now();

      let impact: ImpactLevel = "LOW";
      if (e.impact === "high" || e.impact === "HIGH") impact = "HIGH";
      else if (e.impact === "medium" || e.impact === "medium") impact = "MEDIUM";

      return {
        id: `finnhub_${index}_${timestamp}`,
        title: e.event || "Economic Release",
        utcTimestamp: timestamp,
        impact,
        country: e.country || "Global",
        previous: e.prev || null,
        forecast: e.forecast || null,
        actual: e.actual || null
      };
    });

    setCache(cacheKey, events, CALENDAR_TTL);
    return events;
  } catch (err) {
    clearTimeout(timeout);
    console.error("[Finnhub] Fetch economic calendar failed:", err);
    throw err;
  }
}
