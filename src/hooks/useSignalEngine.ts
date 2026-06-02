import { useEffect } from "react";
import { useAppStore } from "../store/AppContext";
import { UPDATE_SIGNAL } from "../store/actions";
import { useSessionTimer } from "./useSessionTimer";
import { computeOrbBracket, detectOrbBreakout } from "../engines/orb/orbEngine";
import { evaluateLockout } from "../engines/lockout/newsLockout";
import { runSignalMachine } from "../engines/signal/signalMachine";

export function useSignalEngine() {
  const { state, dispatch } = useAppStore();
  const { marketState, calendarState, sentimentState } = state;
  const sessions = useSessionTimer();

  useEffect(() => {
    // We need pricing bars and current price to run calculations
    if (marketState.bars.length === 0 || marketState.currentPrice === 0) {
      return;
    }

    dispatch({ type: UPDATE_SIGNAL, payload: { loading: true } });

    // 1. Determine active session name (Windhoek local timezone)
    // Core priority: Peak Overlap > New York Open > London Open
    let activeSessionName = "";
    const activeSessions = sessions.filter(s => s.isActive);
    
    if (activeSessions.length > 0) {
      const peak = activeSessions.find(s => s.name === "Peak Overlap");
      const ny = activeSessions.find(s => s.name === "New York Open");
      const london = activeSessions.find(s => s.name === "London Open");
      
      activeSessionName = (peak || ny || london || activeSessions[0]).name;
    }

    // 2. Compute ORB bracket (15:30 to 15:45 CAT range)
    const orbBracket = computeOrbBracket(marketState.bars);

    // 3. Evaluate indicators
    const closes = marketState.bars.map(b => b.close);
    const lastBarIndex = marketState.bars.length - 1;
    
    const currentPrice = marketState.currentPrice;
    
    // Fetch latest indicator values
    const ema50 = marketState.ema50.length > 0 ? marketState.ema50[marketState.ema50.length - 1] : null;
    const ema200 = marketState.ema200.length > 0 ? marketState.ema200[marketState.ema200.length - 1] : null;
    const rsi = marketState.rsi.length > 0 ? marketState.rsi[marketState.rsi.length - 1] : null;
    const atr = marketState.atr.length > 0 ? marketState.atr[marketState.atr.length - 1] : null;

    // 4. Detect ORB range breakout
    let orbBreakout = "NONE" as const;
    if (orbBracket.isFormed && ema50 !== null && ema200 !== null) {
      orbBreakout = detectOrbBreakout(currentPrice, orbBracket, ema50, ema200);
    }

    // 5. Evaluate high impact economic calendar News Lockout
    const lockoutInfo = evaluateLockout(calendarState.events);

    // 6. Run FSM Signal State Machine
    const signalOutput = runSignalMachine({
      currentPrice,
      ema50,
      ema200,
      rsi,
      atr,
      orbBracket,
      lockoutInfo,
      sentiment: {
        score: sentimentState.score.score,
        label: sentimentState.score.label
      },
      activeSessionName,
      orbBreakout
    });

    dispatch({
      type: UPDATE_SIGNAL,
      payload: {
        signal: signalOutput,
        loading: false
      }
    });

  }, [
    marketState.bars,
    marketState.currentPrice,
    calendarState.events,
    sentimentState.score,
    sessions
  ]);
}
