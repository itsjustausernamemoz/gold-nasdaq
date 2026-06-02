import { describe, it, expect } from "vitest";
import { computeEMA } from "./technical/ema";
import { computeRSI } from "./technical/rsi";
import { evaluateLockout } from "./lockout/newsLockout";
import { scoreArticle, aggregateSentiment } from "./sentiment/sentimentEngine";
import { utcToWindhoek, WINDHOEK_TZ } from "./timezone/windhoekClock";
import type { EconomicEvent } from "../types/calendar.types";

describe("Forex & Indices Signal Platform - Analytical Engines", () => {
  
  // 1. Timezone Engine Test
  describe("Timezone Engine", () => {
    it("should correctly map a UTC timestamp to Africa/Windhoek timezone (UTC+2)", () => {
      // 12:00:00 UTC -> 14:00:00 Windhoek CAT
      const utcTimestamp = new Date("2026-06-02T12:00:00Z").getTime();
      const zonedDate = utcToWindhoek(utcTimestamp);
      
      expect(zonedDate.getHours()).toBe(14);
      expect(zonedDate.getMinutes()).toBe(0);
    });
  });

  // 2. Exponential Moving Average Test
  describe("EMA Engine", () => {
    it("should correctly compute EMA smoothing values", () => {
      const closes = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
      const period = 5;
      const emaSeries = computeEMA(closes, period);
      
      // Series should be length (closes.length - period + 1)
      expect(emaSeries.length).toBe(6);
      // SMA seed (first 5 closes: 10,11,12,13,14) is 12
      expect(emaSeries[0]).toBe(12);
      // Next elements should be smoothed
      // 15 * (2/6) + 12 * (4/6) = 5 + 8 = 13
      expect(emaSeries[1]).toBe(13);
    });
  });

  // 3. RSI Boundary Tests
  describe("RSI Engine", () => {
    it("should compute maximum RSI boundary of 100 on consecutive gains", () => {
      // Price rises on every single bar
      const closes = [100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150, 155, 160, 165, 170, 175];
      const rsiSeries = computeRSI(closes, 14);
      
      expect(rsiSeries.length).toBe(2);
      expect(rsiSeries[rsiSeries.length - 1]).toBeCloseTo(100, 1);
    });

    it("should compute minimum RSI boundary of 0 on consecutive losses", () => {
      // Price falls on every single bar
      const closes = [200, 190, 180, 170, 160, 150, 140, 130, 120, 110, 100, 90, 80, 70, 60, 50];
      const rsiSeries = computeRSI(closes, 14);
      
      expect(rsiSeries.length).toBe(2);
      expect(rsiSeries[rsiSeries.length - 1]).toBeCloseTo(0, 1);
    });
  });

  // 4. Lockout Window Safety Tests
  describe("News Lockout Safety Engine", () => {
    it("should trigger LOCKOUT state if a high impact news event is active", () => {
      const nowMs = Date.now();
      const mockEvents: EconomicEvent[] = [
        {
          id: "test_news_1",
          title: "US CPI Release",
          utcTimestamp: nowMs + 10 * 60 * 1000, // 10 minutes in future (inside pre-window)
          impact: "HIGH",
          country: "USD",
          previous: "3.1%",
          forecast: "3.3%",
          actual: null
        }
      ];

      const lockout = evaluateLockout(mockEvents);
      expect(lockout.isLocked).toBe(true);
      expect(lockout.triggerEvent?.title).toBe("US CPI Release");
      // Pre-lockout duration is 15 minutes, event in 10 minutes, clears 30 minutes after -> clears in 40 minutes approx
      expect(lockout.minutesUntilClear).toBe(40);
    });

    it("should NOT trigger lockout on low or medium impact news", () => {
      const nowMs = Date.now();
      const mockEvents: EconomicEvent[] = [
        {
          id: "test_news_2",
          title: "FOMC Member Speech",
          utcTimestamp: nowMs + 10 * 60 * 1000, // 10 minutes in future
          impact: "MEDIUM",
          country: "USD",
          previous: null,
          forecast: null,
          actual: null
        }
      ];

      const lockout = evaluateLockout(mockEvents);
      expect(lockout.isLocked).toBe(false);
    });
  });

  // 5. Sentiment Scoring Engine Tests
  describe("Lexicon Sentiment Scoring", () => {
    it("should score positive financial text with positive values", () => {
      const positiveText = "Gold price surge as market bullish rally shows strong recovery growth";
      const score = scoreArticle(positiveText);
      
      expect(score).toBeGreaterThan(0.3);
    });

    it("should score negative financial text with negative values", () => {
      const negativeText = "Nasdaq crash on bearish tech earnings decline and recession panic slump";
      const score = scoreArticle(negativeText);
      
      expect(score).toBeLessThan(-0.3);
    });

    it("should classify neutral news as neutral", () => {
      const neutralNews = [
        { title: "Gold consolidation sideways continues", description: "Prices ranging in quiet session" }
      ];
      const aggregated = aggregateSentiment(neutralNews);
      
      expect(aggregated.label).toBe("NEUTRAL");
      expect(aggregated.score).toBeCloseTo(0.0, 1);
    });
  });
});
