import { OrbBracket } from "./session.types";

export type SignalDirection  = "LONG" | "SHORT" | "WAIT" | "LOCKOUT";
export type SignalConfidence = "HIGH" | "MEDIUM" | "LOW" | "NONE";

export interface LockoutResult {
  isLocked: boolean;
  triggerEvent: any | null;
  minutesUntilClear: number;
}

export interface SignalOutput {
  direction:   SignalDirection;
  confidence:  SignalConfidence;
  entryPrice:  number | null;
  stopLoss:    number | null;
  takeProfit:  number | null;
  rrRatio:     number | null;    // Risk:Reward ratio
  ema50:       number | null;
  ema200:      number | null;
  rsi:         number | null;
  atr:         number | null;
  orbBracket:  OrbBracket | null;
  lockoutInfo: LockoutResult;
  sentiment:   { score: number; label: string };
  generatedAt: Date;             // Windhoek time
  sessionName: string;
}
