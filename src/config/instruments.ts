export interface Instrument {
  id: string;
  ticker: string;
  name: string;
  decimals: number;
  bestSession: string;
  keyDriver: string;
  basePrice: number;
  volatility: number;
}

export const INSTRUMENTS: Instrument[] = [
  {
    id: "gold",
    ticker: "XAU/USD",
    name: "Gold Spot",
    decimals: 2,
    bestSession: "15:30 – 18:30 (NY Overlap)",
    keyDriver: "USD Strength / Risk Sentiment",
    basePrice: 2345.50,
    volatility: 12.0,
  },
  {
    id: "nas100",
    ticker: "NAS100",
    name: "Nasdaq 100",
    decimals: 1,
    bestSession: "15:30 – 22:00 (NY Session)",
    keyDriver: "Tech Earnings / Fed Policy",
    basePrice: 18560.8,
    volatility: 150.0,
  },
];
