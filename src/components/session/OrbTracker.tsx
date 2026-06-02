import { useAppStore } from "../../store/AppContext";
import { getWindhoekNow } from "../../engines/timezone/windhoekClock";
import { ORB_SESSION } from "../../config/sessions";
import { ShieldCheck, Activity, Target } from "lucide-react";

export function OrbTracker() {
  const { state } = useAppStore();
  const { marketState, signalState } = state;
  const signal = signalState.signal;
  
  if (!signal || !signal.orbBracket) {
    return (
      <div className="apple-glass rounded-2xl p-5 border border-slate-800/80 shadow-lg text-slate-500 text-xs font-mono text-center">
        Awaiting signal context for ORB tracker...
      </div>
    );
  }

  const { high, low, isFormed } = signal.orbBracket;
  const currentPrice = marketState.currentPrice;

  // Let's determine active ORB phase based on Windhoek time
  const now = getWindhoekNow();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const startMins = ORB_SESSION.startHour * 60 + ORB_SESSION.startMinute;
  const endMins = startMins + ORB_SESSION.durationMinutes;

  let phase = "INACTIVE";
  let phaseText = "ORB session triggers daily at 15:30 Windhoek time (Wall Street Bell).";

  if (currentMins >= startMins && currentMins < endMins) {
    phase = "FORMING";
    phaseText = "Phase 1: Establishing range high and low bounds. Accumulating bars...";
  } else if (currentMins >= endMins && currentMins < 18 * 60 + 30) {
    phase = "MONITORING";
    phaseText = "Phase 2: Range established. Monitoring for breakout closes aligned with indicators.";
  } else if (isFormed) {
    phase = "EXPIRED";
    phaseText = "Phase 3: ORB session expired (valid only until 18:30 Overlap close).";
  }

  // Calculate price location relative to bracket
  let pct = 50; // default middle
  let breakoutStatus = "RANGING";

  if (high > 0 && low > 0 && high !== low) {
    if (currentPrice > high) {
      pct = 100;
      breakoutStatus = "LONG_BREAKOUT";
    } else if (currentPrice < low) {
      pct = 0;
      breakoutStatus = "SHORT_BREAKOUT";
    } else {
      pct = ((currentPrice - low) / (high - low)) * 100;
    }
  }

  const decimals = currentPrice > 5000 ? 1 : 2;

  return (
    <div className="apple-glass rounded-2xl p-5 flex flex-col gap-4 border border-slate-800/80 shadow-lg">
      
      {/* Title & Phase pill */}
      <div className="flex justify-between items-center border-b border-slate-800/50 pb-3">
        <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
          <Target className="text-gold" size={14} /> Opening Range Breakout (ORB)
        </h2>

        {/* Phase Pill */}
        {phase === "FORMING" && (
          <span className="text-[9px] font-bold bg-amber-950/20 text-amber-400 border border-amber-800/40 px-2 py-0.5 rounded-full animate-pulse">
            ● RANGE FORMING (15m)
          </span>
        )}
        {phase === "MONITORING" && (
          <span className="text-[9px] font-bold bg-green-950/20 text-green-400 border border-green-800/40 px-2 py-0.5 rounded-full">
            ● SCANNING BREAKOUTS
          </span>
        )}
        {phase === "INACTIVE" && (
          <span className="text-[9px] font-bold bg-slate-900 border border-slate-800 text-slate-500 px-2 py-0.5 rounded-full">
            INACTIVE
          </span>
        )}
        {phase === "EXPIRED" && (
          <span className="text-[9px] font-bold bg-slate-950 border border-slate-900 text-slate-600 px-2 py-0.5 rounded-full">
            EXPIRED
          </span>
        )}
      </div>

      {/* Bracket Displays */}
      {high > 0 && low > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl">
              <span className="block text-[10px] text-slate-500 uppercase font-semibold mb-0.5">ORB Range High</span>
              <span className="text-base font-bold font-mono text-slate-200">{high.toFixed(decimals)}</span>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl">
              <span className="block text-[10px] text-slate-500 uppercase font-semibold mb-0.5">ORB Range Low</span>
              <span className="text-base font-bold font-mono text-slate-200">{low.toFixed(decimals)}</span>
            </div>
          </div>

          {/* Visual Breakout Slider */}
          <div className="relative pt-2 pb-1">
            <div className="flex justify-between text-[9px] font-mono text-slate-500 mb-1">
              <span>LOW ({low.toFixed(decimals)})</span>
              <span>HIGH ({high.toFixed(decimals)})</span>
            </div>

            {/* Range Line */}
            <div className="w-full h-2 bg-slate-950 rounded-full relative overflow-hidden">
              {/* Highlight active breakout color */}
              {breakoutStatus === "LONG_BREAKOUT" && <div className="absolute right-0 top-0 bottom-0 w-4 bg-green-500"></div>}
              {breakoutStatus === "SHORT_BREAKOUT" && <div className="absolute left-0 top-0 bottom-0 w-4 bg-red-500"></div>}
            </div>

            {/* Price Cursor Slider */}
            {high !== low && (
              <div
                className="absolute top-[21px] w-3 h-3 bg-gold border border-black rounded-full shadow-lg transform -translate-x-1/2 transition-all duration-300"
                style={{ left: `${pct}%` }}
                title={`Price: ${currentPrice.toFixed(decimals)}`}
              >
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-slate-900 border border-slate-700 text-[9px] text-slate-300 font-mono px-1 rounded shadow">
                  {currentPrice.toFixed(decimals)}
                </div>
              </div>
            )}
          </div>

          {/* Breakout Callouts */}
          {breakoutStatus === "LONG_BREAKOUT" && (
            <div className="bg-green-950/20 border border-green-900/30 rounded-xl p-3 flex gap-2 items-center text-xs text-green-300 font-mono">
              <Activity className="text-green-400 shrink-0" size={14} />
              <span>BULLISH BREAKOUT: Price has crossed ABOVE ORB high bracket boundary.</span>
            </div>
          )}
          {breakoutStatus === "SHORT_BREAKOUT" && (
            <div className="bg-red-950/20 border border-red-900/30 rounded-xl p-3 flex gap-2 items-center text-xs text-red-300 font-mono">
              <Activity className="text-red-400 shrink-0" size={14} />
              <span>BEARISH BREAKOUT: Price has crossed BELOW ORB low bracket boundary.</span>
            </div>
          )}
          {breakoutStatus === "RANGING" && isFormed && (
            <div className="bg-slate-900/30 border border-slate-850/60 rounded-xl p-3 flex gap-2 items-center text-xs text-slate-400 font-mono">
              <ShieldCheck className="text-slate-500 shrink-0" size={14} />
              <span>RANGING: Price is currently consolidated within the ORB range.</span>
            </div>
          )}
        </div>
      ) : (
        <div className="h-24 bg-slate-950/20 border border-dashed border-slate-800/80 rounded-xl flex flex-col justify-center items-center text-slate-500 text-xs font-mono">
          <span>ORB Bracket establishing at 15:30 CAT</span>
        </div>
      )}

      {/* Description caption */}
      <p className="text-[10px] text-slate-500 font-mono leading-relaxed border-t border-slate-800/50 pt-3">
        {phaseText}
      </p>
    </div>
  );
}
