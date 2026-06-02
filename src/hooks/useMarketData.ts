import { useEffect, useRef } from "react";
import { useAppStore } from "../store/AppContext";
import { UPDATE_MARKET_DATA } from "../store/actions";
import { fetchOHLCV } from "../services/api/twelveDataClient";
import { generateHistoricalBars, simulatePriceTick } from "../services/api/mockDataGenerator";
import { computeEMA } from "../engines/technical/ema";
import { computeRSI } from "../engines/technical/rsi";
import { computeATR } from "../engines/technical/atr";
import { getWindhoekNow, utcToWindhoek } from "../engines/timezone/windhoekClock";

export function useMarketData() {
  const { state, dispatch } = useAppStore();
  const { currentInstrument, isDemoMode, apiKeys } = state;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear any active tickers/intervals first
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (isDemoMode) {
      // 1. DEMO MODE: Real-time simulated walk
      // Generate 120 historical bars (oldest first)
      let currentBars = generateHistoricalBars(currentInstrument.id, currentInstrument.basePrice, 120);
      
      const updateData = (barsList: typeof currentBars) => {
        const closes = barsList.map(b => b.close);
        const ema50 = computeEMA(closes, 50);
        const ema200 = computeEMA(closes, 200);
        const rsi = computeRSI(closes, 14);
        const atr = computeATR(barsList, 14);
        const currentPrice = barsList[barsList.length - 1].close;

        dispatch({
          type: UPDATE_MARKET_DATA,
          payload: {
            bars: barsList,
            currentPrice,
            ema50,
            ema200,
            rsi,
            atr
          }
        });
      };

      // Initial update
      updateData(currentBars);

      // Emulate real-time price changes (ticks) every 2 seconds, and new bar addition every 60 seconds
      let lastBarMinute = new Date(currentBars[currentBars.length - 1].time).getMinutes();

      intervalRef.current = setInterval(() => {
        const now = getWindhoekNow();
        const currentMin = now.getMinutes();

        if (currentMin !== lastBarMinute) {
          // 1. Minute changed, append a new bar!
          lastBarMinute = currentMin;
          const lastBar = currentBars[currentBars.length - 1];
          const newTimeMs = lastBar.time + 60_000;
          const zoned = utcToWindhoek(newTimeMs);
          
          const newBar = {
            time: newTimeMs,
            open: lastBar.close,
            high: lastBar.close,
            low: lastBar.close,
            close: lastBar.close,
            volume: Math.floor(Math.random() * 500) + 100,
            windhoekHour: zoned.getHours(),
            windhoekMinute: zoned.getMinutes()
          };
          
          currentBars = [...currentBars.slice(1), newBar]; // maintain 120 bars
        } else {
          // 2. Same minute, simulate tick updates to the current active bar!
          const lastBarIndex = currentBars.length - 1;
          const simulatedBar = simulatePriceTick(currentBars[lastBarIndex], currentInstrument.id === "gold");
          currentBars[lastBarIndex] = simulatedBar;
        }

        updateData(currentBars);
      }, 2000);

    } else {
      // 2. PRODUCTION MODE: Fetch real TwelveData
      const fetchRealData = async () => {
        try {
          // Fetch 100 1-minute bars
          const fetchedBars = await fetchOHLCV(
            currentInstrument.ticker,
            "1min",
            apiKeys.twelveData,
            120
          );

          const closes = fetchedBars.map(b => b.close);
          const ema50 = computeEMA(closes, 50);
          const ema200 = computeEMA(closes, 200);
          const rsi = computeRSI(closes, 14);
          const atr = computeATR(fetchedBars, 14);
          const currentPrice = fetchedBars[fetchedBars.length - 1].close;

          dispatch({
            type: UPDATE_MARKET_DATA,
            payload: {
              bars: fetchedBars,
              currentPrice,
              ema50,
              ema200,
              rsi,
              atr
            }
          });
        } catch (e) {
          console.error("Failed to load real market data:", e);
        }
      };

      fetchRealData();
      
      // Poll every 60 seconds for live feeds
      intervalRef.current = setInterval(fetchRealData, 60_000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [currentInstrument, isDemoMode, apiKeys.twelveData]);
}
