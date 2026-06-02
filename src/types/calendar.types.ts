export type ImpactLevel = "HIGH" | "MEDIUM" | "LOW";

export interface EconomicEvent {
  id: string;
  title: string;
  utcTimestamp: number; // Unix timestamp in ms
  impact: ImpactLevel;
  country: string;
  previous: string | null;
  forecast: string | null;
  actual: string | null;
}
