export interface OHLCVBar {
  time: number; // UTC timestamp ms
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  windhoekHour: number;
  windhoekMinute: number;
}

export interface TickData {
  time: number;
  price: number;
}
