import { getWindhoekNow } from "../timezone/windhoekClock";
import { ORB_SESSION } from "../../config/sessions";
import type { OHLCVBar } from "../../types/market.types";

export interface OrbBracket {
  high: number;
  low:  number;
  isFormed: boolean;
  formedAt: Date | null;
}

export type OrbBreakout = "LONG" | "SHORT" | "NONE";

export function computeOrbBracket(bars: OHLCVBar[]): OrbBracket {
  const now = getWindhoekNow();
  const startMins = ORB_SESSION.startHour * 60 + ORB_SESSION.startMinute;
  const endMins   = startMins + ORB_SESSION.durationMinutes;

  const orbBars = bars.filter(bar => {
    const barMins = bar.windhoekHour * 60 + bar.windhoekMinute;
    return barMins >= startMins && barMins < endMins;
  });

  if (orbBars.length === 0) return { high: 0, low: 0, isFormed: false, formedAt: null };

  const high = Math.max(...orbBars.map(b => b.high));
  const low  = Math.min(...orbBars.map(b => b.low));

  const currentMins = now.getHours() * 60 + now.getMinutes();
  const isFormed = currentMins >= endMins;

  return { high, low, isFormed, formedAt: isFormed ? now : null };
}

export function detectOrbBreakout(
  currentPrice: number,
  bracket: OrbBracket,
  ema50: number,
  ema200: number
): OrbBreakout {
  if (!bracket || !bracket.isFormed || bracket.high === 0) return "NONE";

  const isLongAligned  = currentPrice > ema50 && ema50 > ema200;
  const isShortAligned = currentPrice < ema50 && ema50 < ema200;

  if (currentPrice > bracket.high && isLongAligned)  return "LONG";
  if (currentPrice < bracket.low  && isShortAligned) return "SHORT";
  return "NONE";
}
