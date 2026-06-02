import type { SignalOutput } from "../../types/signal.types";
import { ShieldAlert, RefreshCw, BarChart2 } from "lucide-react";
import { format } from "date-fns";

const directionConfig = {
  LONG: {
    bg: "bg-green-950/20 border-green-500/40 shadow-green-950/10",
    text: "text-green-400",
    label: "▲ BUY / LONG",
    pulse: "bg-green-500",
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.15)]"
  },
  SHORT: {
    bg: "bg-red-950/20 border-red-500/40 shadow-red-950/10",
    text: "text-red-400",
    label: "▼ SELL / SHORT",
    pulse: "bg-red-500",
    glow: "shadow-[0_0_20px_rgba(239,68,68,0.15)]"
  },
  WAIT: {
    bg: "bg-slate-900/30 border-slate-800/80 shadow-black/20",
    text: "text-slate-400",
    label: "— WAIT / STANDBY",
    pulse: "bg-slate-500",
    glow: ""
  },
  LOCKOUT: {
    bg: "bg-red-950/40 border-red-500/70 shadow-red-950/20 animate-pulse",
    text: "text-red-300",
    label: "⛔ LOCKOUT ACTIVE",
    pulse: "bg-red-500",
    glow: "shadow-[0_0_25px_rgba(239,68,68,0.25)]"
  },
};

const confidenceConfig = {
  HIGH: "bg-green-900/40 text-green-300 border-green-700/40",
  MEDIUM: "bg-amber-900/40 text-amber-300 border-amber-700/40",
  LOW: "bg-slate-800/60 text-slate-400 border-slate-700/40",
  NONE: "bg-slate-900/30 text-slate-500 border-slate-800/40",
};

export function SignalCard({ signal, loading }: { signal: SignalOutput | null; loading: boolean }) {
  if (loading || !signal) {
    return (
      <div className="apple-glass rounded-3xl p-8 border border-slate-850 flex flex-col items-center justify-center min-h-[300px]">
        <RefreshCw className="text-gold animate-spin mb-4" size={32} />
        <span className="text-sm text-slate-400 font-mono tracking-widest uppercase">Processing Signal Engine...</span>
      </div>
    );
  }

  const cfg = directionConfig[signal.direction];
  const decimals = signal.sessionName === "None" ? 2 : (signal.entryPrice && signal.entryPrice > 5000 ? 1 : 2);

  return (
    <div className={`apple-glass rounded-3xl p-6 border-2 transition-all duration-500 ${cfg.bg} ${cfg.glow} flex flex-col justify-between min-h-[300px]`}>
      
      {/* Top Banner: Signal Meta & Confidence */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          {/* Pulsing Radar Ring */}
          <div className="relative flex h-3 w-3">
            <span className={`animate-radar absolute inline-flex h-full w-full rounded-full ${cfg.pulse} opacity-75`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${cfg.pulse}`}></span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono font-semibold uppercase tracking-widest">
            ENGINE STATUS
          </span>
        </div>

        {/* Confidence Badge */}
        {signal.confidence !== "NONE" && (
          <div className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold tracking-widest ${confidenceConfig[signal.confidence]}`}>
            {signal.confidence} CONFIDENCE
          </div>
        )}
      </div>

      {/* Prominent Center Direction */}
      <div className="my-3 text-center">
        <div className={`text-4xl md:text-5xl font-black ${cfg.text} tracking-tighter filter drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]`}>
          {cfg.label}
        </div>
        {signal.direction === "WAIT" && (
          <p className="text-xs text-slate-500 font-mono mt-2 tracking-wide">
            Awaiting indicator confluence or session open
          </p>
        )}
        {signal.direction === "LOCKOUT" && (
          <p className="text-xs text-red-400 font-mono mt-2 tracking-wide">
            High-Impact economic release active. Trading blocked.
          </p>
        )}
      </div>

      {/* Target Price Brackets (Only visible for active signals) */}
      {signal.entryPrice && (signal.direction === "LONG" || signal.direction === "SHORT") ? (
        <div className="mt-4 pt-4 border-t border-slate-800/40 grid grid-cols-3 gap-3">
          <div className="bg-slate-900/40 border border-slate-850/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Entry Price</p>
            <p className="text-sm md:text-base text-white font-bold font-mono">{signal.entryPrice.toFixed(decimals)}</p>
          </div>
          
          <div className="bg-red-950/15 border border-red-900/25 rounded-xl p-3 text-center">
            <p className="text-[10px] text-red-400 font-semibold uppercase tracking-wider mb-1">Stop Loss</p>
            <p className="text-sm md:text-base text-red-400 font-bold font-mono">{signal.stopLoss?.toFixed(decimals)}</p>
          </div>

          <div className="bg-green-950/15 border border-green-900/25 rounded-xl p-3 text-center">
            <p className="text-[10px] text-green-400 font-semibold uppercase tracking-wider mb-1">Take Profit</p>
            <p className="text-sm md:text-base text-green-400 font-bold font-mono">{signal.takeProfit?.toFixed(decimals)}</p>
          </div>
        </div>
      ) : null}

      {/* Risk-Reward Bar Meter */}
      {signal.rrRatio && (signal.direction === "LONG" || signal.direction === "SHORT") ? (
        <div className="mt-4 flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <BarChart2 size={13} className="text-gold" /> Risk Reward Ratio:
          </span>
          <span className="text-white font-bold bg-slate-900/80 px-2 py-0.5 border border-slate-800 rounded">
            1 : {signal.rrRatio.toFixed(1)}
          </span>
        </div>
      ) : null}

      {/* Lockout Quick Notice */}
      {signal.direction === "LOCKOUT" && (
        <div className="mt-4 flex gap-2 items-center bg-red-950/20 border border-red-900/40 rounded-xl p-3 text-xs text-red-300">
          <ShieldAlert size={14} className="text-red-400 shrink-0" />
          <p className="leading-snug">
            Capital preservation safety override is active. No new signals will generate until the calendar release window clears.
          </p>
        </div>
      )}

      {/* Bottom bar: Timestamps and details */}
      <div className="mt-5 pt-3 border-t border-slate-850 flex justify-between items-center text-[10px] text-slate-500 font-mono">
        <span>GENERATED CAT: {format(signal.generatedAt, "HH:mm:ss")}</span>
        <span className="uppercase">{signal.sessionName} SESSION</span>
      </div>
    </div>
  );
}
