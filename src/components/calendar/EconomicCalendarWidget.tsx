import { useState, useEffect } from "react";
import { useAppStore } from "../../store/AppContext";
import { formatDistanceToNow, format } from "date-fns";
import { Calendar, AlertTriangle, Clock, RefreshCw } from "lucide-react";
import { utcToWindhoek } from "../../engines/timezone/windhoekClock";

export function EconomicCalendarWidget() {
  const { state } = useAppStore();
  const { calendarState } = state;
  const { events, loading } = calendarState;

  const [tickingTime, setTickingTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setTickingTime(Date.now());
    }, 10000); // refresh distance strings every 10s
    return () => clearInterval(timer);
  }, []);

  const getImpactBadge = (impact: string) => {
    if (impact === "HIGH") return "text-red-400 bg-red-950/30 border-red-800/40";
    if (impact === "MEDIUM") return "text-orange-400 bg-orange-950/30 border-orange-800/40";
    return "text-yellow-400 bg-yellow-950/30 border-yellow-800/40";
  };

  // Find the next upcoming HIGH impact event
  const getNextHighEvent = () => {
    const nowMs = Date.now();
    const futureHighEvents = events
      .filter((e) => e.impact === "HIGH" && e.utcTimestamp > nowMs)
      .sort((a, b) => a.utcTimestamp - b.utcTimestamp);

    return futureHighEvents.length > 0 ? futureHighEvents[0] : null;
  };

  const nextHigh = getNextHighEvent();

  return (
    <div className="apple-glass rounded-2xl p-5 flex flex-col gap-4 border border-slate-800/80 shadow-lg h-full justify-between">
      
      {/* Title Block */}
      <div className="flex justify-between items-center border-b border-slate-800/50 pb-3">
        <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
          <Calendar className="text-gold" size={14} /> Economic Calendar
        </h2>
        <span className="text-[10px] text-slate-500 font-mono">Today's Schedule</span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-10">
          <RefreshCw className="text-gold animate-spin mb-2" size={20} />
          <span className="text-[10px] text-slate-500 font-mono">RETRIEVING ECONOMIC CALENDAR...</span>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Next High Impact Event Alert Banner */}
          {nextHigh && (
            <div className="bg-red-950/20 border border-red-900/40 rounded-xl p-3.5 flex gap-2 items-start animate-pulse">
              <AlertTriangle className="text-red-400 shrink-0 mt-0.5" size={16} />
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold font-mono tracking-widest text-red-400 uppercase">
                  UPCOMING HIGH-IMPACT RELEASE
                </span>
                <span className="text-xs font-bold text-white leading-tight">{nextHigh.title}</span>
                <span className="text-[10px] text-red-300/80 font-mono">
                  Releasing in {formatDistanceToNow(new Date(nextHigh.utcTimestamp))} (
                  {format(utcToWindhoek(nextHigh.utcTimestamp), "HH:mm")} CAT)
                </span>
              </div>
            </div>
          )}

          {/* Events Timeline */}
          <div className="space-y-2">
            <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1">
              {events.length > 0 ? (
                events
                  .sort((a, b) => a.utcTimestamp - b.utcTimestamp)
                  .map((evt) => {
                    const eventZoned = utcToWindhoek(evt.utcTimestamp);
                    const isPast = evt.utcTimestamp < tickingTime;

                    return (
                      <div
                        key={evt.id}
                        className={`bg-slate-950/30 border border-slate-900 rounded-lg p-2.5 flex items-center justify-between gap-3 ${
                          isPast ? "opacity-60" : ""
                        }`}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[11px] font-semibold text-slate-200 leading-normal">
                            {evt.title}
                          </span>
                          <div className="flex items-center gap-2 text-[9px] text-slate-500 font-mono">
                            <span className="text-slate-400">{evt.country}</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5">
                              <Clock size={10} /> {format(eventZoned, "HH:mm")} CAT
                            </span>
                            {evt.forecast && (
                              <>
                                <span>•</span>
                                <span>FCST: {evt.forecast}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Impact Level Badge */}
                        <span className={`text-[8px] font-bold border px-1.5 py-0.5 rounded font-mono ${getImpactBadge(evt.impact)}`}>
                          {evt.impact}
                        </span>
                      </div>
                    );
                  })
              ) : (
                <div className="text-center py-6 text-slate-500 text-[10px] font-mono border border-dashed border-slate-800 rounded-xl">
                  No key economic releases scheduled for today.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Caption info */}
      <div className="flex gap-2 items-start border-t border-slate-800/50 pt-3 mt-1">
        <Clock className="text-slate-500 mt-0.5 shrink-0" size={13} />
        <p className="text-[9px] text-slate-500 font-mono leading-normal">
          Timezone checks automatically match all macro schedules to GMT+2 Windhoek Central Africa Time.
        </p>
      </div>
    </div>
  );
}
