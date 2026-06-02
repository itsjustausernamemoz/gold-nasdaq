import { useSessionTimer, formatCountdown } from "../../hooks/useSessionTimer";
import { Clock, TrendingUp } from "lucide-react";

export function SessionTimerPanel() {
  const sessions = useSessionTimer();

  // Helper to compute progress bar percentage
  const getSessionProgress = (session: typeof sessions[0]) => {
    const totalDurationMins = (session.closeHour * 60 + session.closeMinute) - (session.openHour * 60 + session.openMinute);
    if (totalDurationMins <= 0) return 0;
    const elapsed = totalDurationMins - session.minsRemaining;
    return Math.max(0, Math.min(100, (elapsed / totalDurationMins) * 100));
  };

  return (
    <div className="apple-glass rounded-2xl p-5 flex flex-col gap-4 border border-slate-800/80 shadow-lg">
      <div className="flex justify-between items-center border-b border-slate-800/50 pb-3">
        <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
          <Clock className="text-gold" size={14} /> Regional Trading Sessions
        </h2>
        <span className="text-[10px] text-slate-500 font-mono">GMT+2 Base</span>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => {
          const progress = getSessionProgress(session);
          
          return (
            <div
              key={session.name}
              className={`rounded-xl p-4 border transition-all duration-300 ${
                session.isActive
                  ? "bg-slate-900/60 border-green-500/30 shadow-md shadow-green-950/10"
                  : "bg-slate-950/20 border-slate-850"
              }`}
            >
              {/* Session Meta */}
              <div className="flex justify-between items-start mb-2">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white tracking-wide">{session.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {session.openHour.toString().padStart(2, "0")}:{session.openMinute.toString().padStart(2, "0")} –{" "}
                    {session.closeHour.toString().padStart(2, "0")}:{session.closeMinute.toString().padStart(2, "0")}
                  </span>
                </div>
                {session.isActive ? (
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping"></span>
                    <span className="text-[10px] text-green-400 font-bold tracking-widest uppercase bg-green-950/30 border border-green-800/40 px-2 py-0.5 rounded-full">
                      ● ACTIVE
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase bg-slate-900/40 border border-slate-800 px-2 py-0.5 rounded-full">
                    CLOSED
                  </span>
                )}
              </div>

              {/* Countdown Context */}
              <div className="text-xs font-mono mb-3">
                {session.isActive ? (
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Remaining time:</span>
                    <span className="text-green-400 font-semibold">{formatCountdown(session.minsRemaining)}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Opens in:</span>
                    <span className="text-slate-300 font-semibold">{formatCountdown(session.minsUntilOpen)}</span>
                  </div>
                )}
              </div>

              {/* Progress Slider (Only visible when active) */}
              {session.isActive ? (
                <div className="w-full bg-slate-950 rounded-full h-1 overflow-hidden">
                  <div
                    className="bg-green-500 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              ) : (
                <div className="w-full bg-slate-950/40 rounded-full h-[1px]"></div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 items-start border-t border-slate-800/50 pt-3">
        <TrendingUp className="text-gold mt-0.5 shrink-0" size={13} />
        <p className="text-[10px] text-slate-500 leading-normal">
          The Peak Overlap session (London Open & NY Open active concurrently) offers premium order volume and narrow spreads.
        </p>
      </div>
    </div>
  );
}
