import type { OHLCVBar } from "../../types/market.types";
import type { EconomicEvent } from "../../types/calendar.types";
import type { NewsArticle } from "../../types/sentiment.types";
import { getWindhoekNow, utcToWindhoek } from "../../engines/timezone/windhoekClock";
import { addMinutes, subMinutes, setHours, setMinutes } from "date-fns";

// Generates historical bars representing the last `count` minutes up to now
export function generateHistoricalBars(instrumentId: string, basePrice: number, count = 120): OHLCVBar[] {
  const bars: OHLCVBar[] = [];
  const now = getWindhoekNow();
  let currentPrice = basePrice;
  const isGold = instrumentId === "gold";
  const vol = isGold ? 1.5 : 8.0;

  // Let's generate chronological bars (oldest first)
  for (let i = count; i > 0; i--) {
    const barTime = subMinutes(now, i);
    const barTimeMs = barTime.getTime();
    const zoned = utcToWindhoek(barTimeMs);

    // Add a random walk with upward trend bias
    const change = (Math.random() - 0.48) * vol;
    const open = currentPrice;
    const close = currentPrice + change;
    const high = Math.max(open, close) + Math.random() * (vol / 2);
    const low = Math.min(open, close) - Math.random() * (vol / 2);
    const volume = Math.floor(Math.random() * 500) + 100;

    bars.push({
      time: barTimeMs,
      open: parseFloat(open.toFixed(isGold ? 2 : 1)),
      high: parseFloat(high.toFixed(isGold ? 2 : 1)),
      low: parseFloat(low.toFixed(isGold ? 2 : 1)),
      close: parseFloat(close.toFixed(isGold ? 2 : 1)),
      volume,
      windhoekHour: zoned.getHours(),
      windhoekMinute: zoned.getMinutes()
    });

    currentPrice = close;
  }

  return bars;
}

// Emulates a real-time tick price change
export function simulatePriceTick(lastBar: OHLCVBar, isGold: boolean): OHLCVBar {
  const vol = isGold ? 0.3 : 1.5;
  const change = (Math.random() - 0.5) * vol;
  const nextClose = parseFloat((lastBar.close + change).toFixed(isGold ? 2 : 1));
  const nextHigh = parseFloat(Math.max(lastBar.high, nextClose).toFixed(isGold ? 2 : 1));
  const nextLow = parseFloat(Math.min(lastBar.low, nextClose).toFixed(isGold ? 2 : 1));

  return {
    ...lastBar,
    close: nextClose,
    high: nextHigh,
    low: nextLow
  };
}

// Generates realistic macroeconomic releases placed relative to current time
// We strategically place a HIGH impact event 10 minutes in the future, so the user can easily witness news lockouts!
export function generateMockCalendarEvents(): EconomicEvent[] {
  const now = getWindhoekNow();
  const baseToday = now;

  return [
    {
      id: "mock_event_1",
      title: "German Flash Manufacturing PMI",
      utcTimestamp: subMinutes(baseToday, 180).getTime(), // 3 hours ago
      impact: "MEDIUM",
      country: "EUR",
      previous: "42.5",
      forecast: "43.1",
      actual: "43.5"
    },
    {
      id: "mock_event_2",
      title: "Core Retail Sales m/m",
      utcTimestamp: subMinutes(baseToday, 60).getTime(), // 1 hour ago
      impact: "HIGH",
      country: "USD",
      previous: "0.2%",
      forecast: "0.5%",
      actual: "0.7%"
    },
    {
      id: "mock_event_3",
      title: "US Consumer Price Index (CPI) y/y",
      // Place it 10 minutes in the future from right now to test the PRE-LOCKOUT window live!
      utcTimestamp: addMinutes(baseToday, 10).getTime(),
      impact: "HIGH",
      country: "USD",
      previous: "3.2%",
      forecast: "3.4%",
      actual: null
    },
    {
      id: "mock_event_4",
      title: "FOMC Member Speech",
      utcTimestamp: addMinutes(baseToday, 120).getTime(), // 2 hours from now
      impact: "LOW",
      country: "USD",
      previous: null,
      forecast: null,
      actual: null
    },
    {
      id: "mock_event_5",
      title: "Fed Interest Rate Decision",
      utcTimestamp: addMinutes(baseToday, 300).getTime(), // 5 hours from now
      impact: "HIGH",
      country: "USD",
      previous: "5.50%",
      forecast: "5.50%",
      actual: null
    }
  ];
}

// Generates lexicon-trigger news articles based on symbol
export function generateMockNewsArticles(instrumentId: string, sentimentBias: "POSITIVE" | "NEGATIVE" | "NEUTRAL" = "NEUTRAL"): NewsArticle[] {
  const isGold = instrumentId === "gold";
  const name = isGold ? "Gold Spot" : "Nasdaq 100";
  const baseTime = Date.now();

  const positiveHeadlines = [
    {
      title: `${name} Bullish Surge: Market Rallies After Strong Breakout Signal`,
      description: "Analysts project massive upside recovery. Investors show strong confidence as buyers drive demand after an inflation beat uptick."
    },
    {
      title: `${name} Breaks Key Resistance, Rally Accelerates On Growth Optimism`,
      description: "A major bullish impulse was confirmed. Market indicators highlight technical strength and strong positive accumulation."
    }
  ];

  const negativeHeadlines = [
    {
      title: `${name} Bearish Crash: Slumps Deeply On Downturn Recession Worries`,
      description: "Weak tech earnings miss expectations. Selling pressure triggers a major sell-off slump as investors panic and fear downturn."
    },
    {
      title: `${name} Plunges Below Key Support Level Amid Severe Decline Concerns`,
      description: "Decline and market panic accelerate bearish momentum. Sentiment turns deeply negative in risk off slide."
    }
  ];

  const neutralHeadlines = [
    {
      title: `${name} Consolidation: Prices Ranging in Narrow Choppy Band`,
      description: "Market participants await interest rate decisions. Momentum indicators remain flat in a quiet session."
    },
    {
      title: `Analysts Debate Next Major Move For ${name}`,
      description: "Sideways trading continues. Volume remains thin ahead of today's key central bank statement."
    }
  ];

  let rawList = neutralHeadlines;
  if (sentimentBias === "POSITIVE") rawList = positiveHeadlines;
  else if (sentimentBias === "NEGATIVE") rawList = negativeHeadlines;
  else {
    // default mix
    rawList = [positiveHeadlines[0], negativeHeadlines[0], neutralHeadlines[1]];
  }

  return rawList.map((h, i) => ({
    title: h.title,
    description: h.description,
    source: "Bloomberg Financial",
    url: "https://bloomberg.com",
    publishedAt: baseTime - i * 3600000
  }));
}
