export interface OrbBracket {
  high: number;
  low: number;
  isFormed: boolean;
  formedAt: Date | null;
}

export type OrbBreakout = "LONG" | "SHORT" | "NONE";

export interface SessionData {
  name: string;
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  color: string;
  isActive: boolean;
  minsUntilOpen: number;
  minsRemaining: number;
}
