import { useEffect } from "react";
import { useAppStore } from "../store/AppContext";
import { UPDATE_CALENDAR } from "../store/actions";
import { fetchEconomicCalendar } from "../services/api/finnhubClient";
import { generateMockCalendarEvents } from "../services/api/mockDataGenerator";

export function useEconomicCalendar() {
  const { state, dispatch } = useAppStore();
  const { isDemoMode, apiKeys } = state;

  useEffect(() => {
    let active = true;

    const loadCalendar = async () => {
      dispatch({ type: UPDATE_CALENDAR, payload: { loading: true, error: null } });
      try {
        if (isDemoMode) {
          // Generate relative timezone mock events
          const events = generateMockCalendarEvents();
          if (active) {
            dispatch({
              type: UPDATE_CALENDAR,
              payload: { events, loading: false }
            });
          }
        } else {
          // Fetch live events
          const events = await fetchEconomicCalendar(apiKeys.finnhub);
          if (active) {
            dispatch({
              type: UPDATE_CALENDAR,
              payload: { events, loading: false }
            });
          }
        }
      } catch (err: any) {
        if (active) {
          dispatch({
            type: UPDATE_CALENDAR,
            payload: { error: err.message || "Failed to fetch calendar", loading: false }
          });
        }
      }
    };

    loadCalendar();

    // Poll calendar hourly (3600000ms)
    const interval = setInterval(loadCalendar, 3600_000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isDemoMode, apiKeys.finnhub]);
}
