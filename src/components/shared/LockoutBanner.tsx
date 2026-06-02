import { AlertTriangle, ShieldAlert } from "lucide-react";
import type { LockoutResult } from "../../types/signal.types";

export function LockoutBanner({ lockout }: { lockout: LockoutResult }) {
  if (!lockout || !lockout.isLocked) return null;
  const { triggerEvent, minutesUntilClear } = lockout;

  return (
    <div className="bg-red-950/70 border-2 border-red-500/70 rounded-2xl p-4 shadow-2xl flex gap-4 items-start animate-pulse mb-6 max-w-4xl mx-auto">
      <div className="bg-red-500/10 p-2.5 rounded-xl border border-red-500/20 shrink-0">
        <ShieldAlert className="text-red-400" size={24} />
      </div>
      <div className="flex-1">
        <h3 className="text-red-200 font-black text-sm md:text-base flex items-center gap-1.5 uppercase tracking-wide">
          ⛔ SAFETY LOCKOUT ACTIVE — TRADING BLOCKED
        </h3>
        <p className="text-red-300 text-xs mt-1 font-mono">
          RELEASE: {triggerEvent?.title || "High-Impact Macro Announcement"} ({triggerEvent?.country})
        </p>
        <p className="text-red-400 text-[10px] font-mono mt-1 font-semibold uppercase">
          Signal engine is strictly suspended. Clearing in approximately {minutesUntilClear} minutes.
        </p>
      </div>
    </div>
  );
}
