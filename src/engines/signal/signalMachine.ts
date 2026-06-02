import type { SignalOutput, SignalDirection, SignalConfidence } from "../../types/signal.types";
import type { OrbBracket, OrbBreakout } from "../../types/session.types";
import type { LockoutResult } from "../../types/signal.types";
import { computeSLTP } from "../technical/atr";

export function runSignalMachine(params: {
  currentPrice: number;
  ema50: number | null;
  ema200: number | null;
  rsi: number | null;
  atr: number | null;
  orbBracket: OrbBracket | null;
  lockoutInfo: LockoutResult;
  sentiment: { score: number; label: string };
  activeSessionName: string; // empty string if none is active
  orbBreakout: OrbBreakout;
}): SignalOutput {
  const {
    currentPrice,
    ema50,
    ema200,
    rsi,
    atr,
    orbBracket,
    lockoutInfo,
    sentiment,
    activeSessionName,
    orbBreakout,
  } = params;

  const now = new Date();

  // Baseline return structure
  const baseOutput = (
    direction: SignalDirection,
    confidence: SignalConfidence,
    entryPrice: number | null = null,
    stopLoss: number | null = null,
    takeProfit: number | null = null,
    rrRatio: number | null = null
  ): SignalOutput => ({
    direction,
    confidence,
    entryPrice,
    stopLoss,
    takeProfit,
    rrRatio,
    ema50,
    ema200,
    rsi,
    atr,
    orbBracket,
    lockoutInfo,
    sentiment,
    generatedAt: now,
    sessionName: activeSessionName || "None",
  });

  // Priority 1: News Lockout active
  if (lockoutInfo.isLocked) {
    return baseOutput("LOCKOUT", "NONE");
  }

  // Priority 2: Outside all active sessions
  if (!activeSessionName) {
    return baseOutput("WAIT", "NONE");
  }

  // Ensure indicators are available. If not, wait
  if (ema50 === null || ema200 === null || rsi === null || atr === null) {
    return baseOutput("WAIT", "NONE");
  }

  // Priority 3: Price ranging/choppy (price between EMAs)
  const isChoppy =
    (currentPrice >= ema50 && currentPrice <= ema200) ||
    (currentPrice <= ema50 && currentPrice >= ema200);
  if (isChoppy) {
    return baseOutput("WAIT", "NONE");
  }

  // Stacking conditions
  const isBullishStack = currentPrice > ema50 && ema50 > ema200;
  const isBearishStack = currentPrice < ema50 && ema50 < ema200;

  // Priority 4: Sentiment STRONGLY blocks direction
  // Strongly Negative sentiment (score < -0.5) blocks LONG
  // Strongly Positive sentiment (score > 0.5) blocks SHORT
  const isLongBlockedBySentiment = sentiment.score < -0.5;
  const isShortBlockedBySentiment = sentiment.score > 0.5;

  // Let's compute SL/TP multipliers (Standard: SL = 1.5 * ATR, TP = 3.0 * ATR)
  const { sl: longSL, tp: longTP, riskRewardRatio: longRR } = computeSLTP(currentPrice, atr, "LONG");
  const { sl: shortSL, tp: shortTP, riskRewardRatio: shortRR } = computeSLTP(currentPrice, atr, "SHORT");

  // Priority 5 & 6: ORB breakout + trend aligned
  if (orbBreakout === "LONG") {
    if (isBullishStack) {
      if (isLongBlockedBySentiment) {
        return baseOutput("WAIT", "NONE"); // blocked by sentiment
      }
      return baseOutput("LONG", "HIGH", currentPrice, longSL, longTP, longRR);
    }
  }

  if (orbBreakout === "SHORT") {
    if (isBearishStack) {
      if (isShortBlockedBySentiment) {
        return baseOutput("WAIT", "NONE"); // blocked by sentiment
      }
      return baseOutput("SHORT", "HIGH", currentPrice, shortSL, shortTP, shortRR);
    }
  }

  // Priority 7 & 8: Trend stack + RSI in range (no ORB)
  if (isBullishStack) {
    const isRsiLongAligned = rsi >= 40 && rsi <= 70;
    if (isRsiLongAligned && !isLongBlockedBySentiment) {
      return baseOutput("LONG", "MEDIUM", currentPrice, longSL, longTP, longRR);
    }
  }

  if (isBearishStack) {
    const isRsiShortAligned = rsi >= 30 && rsi <= 60;
    if (isRsiShortAligned && !isShortBlockedBySentiment) {
      return baseOutput("SHORT", "MEDIUM", currentPrice, shortSL, shortTP, shortRR);
    }
  }

  // Priority 9: Default Wait
  return baseOutput("WAIT", "NONE");
}
