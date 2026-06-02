import { useState, useEffect } from "react";
import { getWindhoekNow } from "../engines/timezone/windhoekClock";
import { SESSIONS } from "../config/sessions";
import type { SessionData } from "../types/session.types";

export function formatCountdown(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, "0")}h ${m.toString().padStart(2, "0")}m`;
}

export function useSessionTimer(): SessionData[] {
  const [sessionData, setSessionData] = useState<SessionData[]>(computeSessionData());

  useEffect(() => {
    setSessionData(computeSessionData());
    const interval = setInterval(() => {
      setSessionData(computeSessionData());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return sessionData;
}

function computeSessionData(): SessionData[] {
  const now = getWindhoekNow();
  const currentMins = now.getHours() * 60 + now.getMinutes();

  return SESSIONS.map(session => {
    const openMins  = session.openHour  * 60 + session.openMinute;
    const closeMins = session.closeHour * 60 + session.closeMinute;
    
    // Check if session spans past midnight (in CAT schedules all sessions are intraday, but general safety)
    const isActive  = currentMins >= openMins && currentMins < closeMins;
    
    // Calculate minutes until opening
    let minsUntilOpen = 0;
    if (!isActive) {
      minsUntilOpen = (openMins - currentMins + 1440) % 1440;
    }
    
    // Calculate minutes remaining
    const minsRemaining = isActive ? (closeMins - currentMins) : 0;

    return {
      ...session,
      isActive,
      minsUntilOpen,
      minsRemaining
    };
  });
}
