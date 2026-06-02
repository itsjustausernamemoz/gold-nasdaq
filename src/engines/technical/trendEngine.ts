export type TrendBias = "LONG" | "SHORT" | "WAIT";

export interface TrendAnalysis {
  bias: TrendBias;
  reason: string;
  isLongBlocked: boolean;
  isShortBlocked: boolean;
}

export function evaluateTrend(
  currentPrice: number,
  ema50: number,
  ema200: number,
  rsi: number
): TrendAnalysis {
  const isOverbought = rsi > 75;
  const isOversold = rsi < 25;

  const isLongBlocked = isOverbought;
  const isShortBlocked = isOversold;

  // Stacking conditions
  const isBullishStack = currentPrice > ema50 && ema50 > ema200;
  const isBearishStack = currentPrice < ema50 && ema50 < ema200;

  // Check if choppy (price between EMAs)
  const betweenEMAs =
    (currentPrice >= ema50 && currentPrice <= ema200) ||
    (currentPrice <= ema50 && currentPrice >= ema200);

  if (betweenEMAs) {
    return {
      bias: "WAIT",
      reason: "Price is between EMA-50 and EMA-200 (ranging market)",
      isLongBlocked,
      isShortBlocked,
    };
  }

  if (isBullishStack) {
    // RSI check for LONG: 40-70
    if (rsi >= 40 && rsi <= 70) {
      return {
        bias: "LONG",
        reason: "Bullish Trend Stack (Price > EMA50 > EMA200) & RSI Aligned (40-70)",
        isLongBlocked,
        isShortBlocked,
      };
    } else {
      return {
        bias: "WAIT",
        reason: "Bullish Stack but RSI is out of alignment range (40-70)",
        isLongBlocked,
        isShortBlocked,
      };
    }
  }

  if (isBearishStack) {
    // RSI check for SHORT: 30-60
    if (rsi >= 30 && rsi <= 60) {
      return {
        bias: "SHORT",
        reason: "Bearish Trend Stack (Price < EMA50 < EMA200) & RSI Aligned (30-60)",
        isLongBlocked,
        isShortBlocked,
      };
    } else {
      return {
        bias: "WAIT",
        reason: "Bearish Stack but RSI is out of alignment range (30-60)",
        isLongBlocked,
        isShortBlocked,
      };
    }
  }

  return {
    bias: "WAIT",
    reason: "No strong EMA alignment / confluence",
    isLongBlocked,
    isShortBlocked,
  };
}
