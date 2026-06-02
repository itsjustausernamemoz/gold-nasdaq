import type { OHLCVBar } from "../../types/market.types";

export function computeATR(bars: OHLCVBar[], period = 14): number[] {
  if (bars.length < 2) return [];
  const trValues: number[] = [];

  for (let i = 1; i < bars.length; i++) {
    const { high, low } = bars[i];
    const prevClose = bars[i - 1].close;
    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low  - prevClose)
    );
    trValues.push(tr);
  }

  if (trValues.length < period) return [];

  // Wilder smoothing for ATR
  const atr: number[] = [];
  atr.push(trValues.slice(0, period).reduce((a, b) => a + b, 0) / period);

  for (let i = period; i < trValues.length; i++) {
    atr.push((atr[atr.length - 1] * (period - 1) + trValues[i]) / period);
  }
  return atr;
}

export function computeSLTP(
  entryPrice: number,
  atr: number,
  direction: "LONG" | "SHORT",
  slMultiplier = 1.5,
  tpMultiplier = 3.0
) {
  const sl = direction === "LONG"
    ? entryPrice - atr * slMultiplier
    : entryPrice + atr * slMultiplier;
  const tp = direction === "LONG"
    ? entryPrice + atr * tpMultiplier
    : entryPrice - atr * tpMultiplier;
  return { sl, tp, riskRewardRatio: tpMultiplier / slMultiplier };
}
