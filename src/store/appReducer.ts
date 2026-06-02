import * as actions from "./actions";
import { INSTRUMENTS, Instrument } from "../config/instruments";
import type { OHLCVBar } from "../types/market.types";
import type { EconomicEvent } from "../types/calendar.types";
import type { NewsArticle, SentimentScore } from "../types/sentiment.types";
import type { SignalOutput } from "../types/signal.types";

export interface ApiKeys {
  twelveData: string;
  finnhub: string;
  newsApi: string;
}

export interface AppState {
  currentInstrument: Instrument;
  apiKeys: ApiKeys;
  isDemoMode: boolean;
  sentimentBias: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
  marketState: {
    bars: OHLCVBar[];
    currentPrice: number;
    ema50: number[];
    ema200: number[];
    rsi: number[];
    atr: number[];
  };
  calendarState: {
    events: EconomicEvent[];
    loading: boolean;
    error: string | null;
  };
  sentimentState: {
    articles: NewsArticle[];
    score: SentimentScore;
    loading: boolean;
    error: string | null;
  };
  signalState: {
    signal: SignalOutput | null;
    loading: boolean;
    error: string | null;
  };
}

export const initialKeys: ApiKeys = {
  twelveData: import.meta.env.VITE_TWELVE_DATA_KEY || "",
  finnhub: import.meta.env.VITE_FINNHUB_KEY || "",
  newsApi: import.meta.env.VITE_NEWS_API_KEY || "",
};

export const initialState: AppState = {
  currentInstrument: INSTRUMENTS[0], // XAU/USD by default
  apiKeys: initialKeys,
  isDemoMode: !(initialKeys.twelveData && initialKeys.finnhub && initialKeys.newsApi), // Auto-fallback if keys missing
  sentimentBias: "NEUTRAL",
  marketState: {
    bars: [],
    currentPrice: 0,
    ema50: [],
    ema200: [],
    rsi: [],
    atr: [],
  },
  calendarState: {
    events: [],
    loading: false,
    error: null,
  },
  sentimentState: {
    articles: [],
    score: { score: 0, label: "NEUTRAL" },
    loading: false,
    error: null,
  },
  signalState: {
    signal: null,
    loading: false,
    error: null,
  },
};

export type AppAction =
  | { type: typeof actions.SET_INSTRUMENT; payload: Instrument }
  | { type: typeof actions.SET_API_KEYS; payload: ApiKeys }
  | { type: typeof actions.SET_DEMO_MODE; payload: boolean }
  | { type: typeof actions.SET_SENTIMENT_BIAS; payload: "POSITIVE" | "NEGATIVE" | "NEUTRAL" }
  | { type: typeof actions.UPDATE_MARKET_DATA; payload: AppState["marketState"] }
  | { type: typeof actions.UPDATE_CALENDAR; payload: Partial<AppState["calendarState"]> }
  | { type: typeof actions.UPDATE_NEWS_SENTIMENT; payload: Partial<AppState["sentimentState"]> }
  | { type: typeof actions.UPDATE_SIGNAL; payload: Partial<AppState["signalState"]> };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case actions.SET_INSTRUMENT:
      return {
        ...state,
        currentInstrument: action.payload,
        // Reset market prices and signals to avoid flash updates
        marketState: {
          bars: [],
          currentPrice: 0,
          ema50: [],
          ema200: [],
          rsi: [],
          atr: [],
        },
        signalState: {
          signal: null,
          loading: false,
          error: null,
        },
      };

    case actions.SET_API_KEYS:
      return {
        ...state,
        apiKeys: action.payload,
        // Automatically switch demo mode status based on key presence
        isDemoMode: !(action.payload.twelveData && action.payload.finnhub && action.payload.newsApi),
      };

    case actions.SET_DEMO_MODE:
      return {
        ...state,
        isDemoMode: action.payload,
      };

    case actions.SET_SENTIMENT_BIAS:
      return {
        ...state,
        sentimentBias: action.payload,
      };

    case actions.UPDATE_MARKET_DATA:
      return {
        ...state,
        marketState: action.payload,
      };

    case actions.UPDATE_CALENDAR:
      return {
        ...state,
        calendarState: {
          ...state.calendarState,
          ...action.payload,
        },
      };

    case actions.UPDATE_NEWS_SENTIMENT:
      return {
        ...state,
        sentimentState: {
          ...state.sentimentState,
          ...action.payload,
        },
      };

    case actions.UPDATE_SIGNAL:
      return {
        ...state,
        signalState: {
          ...state.signalState,
          ...action.payload,
        },
      };

    default:
      return state;
  }
}
