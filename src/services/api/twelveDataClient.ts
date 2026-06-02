import { getCached, setCache } from "../cache/sessionStorageCache";
import type { OHLCVBar } from "../../types/market.types";
import { utcToWindhoek } from "../../engines/timezone/windhoekClock";
import { canMakeRequest, recordRequest } from "../cache/requestBudget";

const BASE = "https://api.twelvedata.com";
const OHLCV_TTL = 60_000;   // 60 seconds

export async function fetchOHLCV(
  symbol: string,
  interval: "1min" | "5min" | "15min",
  apiKey: string,
  outputSize = 100
): Promise<OHLCVBar[]> {
  if (!apiKey) throw new Error("TwelveData API Key is required");

  const cacheKey = `ohlcv_${symbol}_${interval}`;
  const cached = getCached<OHLCVBar[]>(cacheKey);
  if (cached) return cached;

  if (!canMakeRequest("twelvedata")) {
    throw new Error("TwelveData daily API request budget exhausted!");
  }

  // Format Nasdaq and Gold tickers for TwelveData (e.g. Gold is XAU/USD, Nasdaq is IXIC or QQQ or NDX depending on provider, we will let symbol pass)
  const url = `${BASE}/time_series?symbol=${symbol}&interval=${interval}&outputsize=${outputSize}&apikey=${apiKey}&format=JSON`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    recordRequest("twelvedata");
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.status === "error") throw new Error(json.message);
    if (!json.values || json.values.length === 0) throw new Error("No market values returned from TwelveData");

    const bars: OHLCVBar[] = json.values.map((v: any) => {
      // TwelveData usually returns in exchange time. Let's parse and treat as UTC/zoned
      const timeMs = new Date(v.datetime).getTime();
      const zoned = utcToWindhoek(timeMs);
      return {
        time:   timeMs,
        open:   parseFloat(v.open),
        high:   parseFloat(v.high),
        low:    parseFloat(v.low),
        close:  parseFloat(v.close),
        volume: parseFloat(v.volume ?? "0"),
        windhoekHour: zoned.getHours(),
        windhoekMinute: zoned.getMinutes()
      };
    });

    // Reverse so it's chronologically ordered (oldest to newest)
    bars.reverse();

    setCache(cacheKey, bars, OHLCV_TTL);
    return bars;
  } catch (err) {
    clearTimeout(timeout);
    console.error("[TwelveData] Fetch failed:", err);
    throw err;
  }
}
