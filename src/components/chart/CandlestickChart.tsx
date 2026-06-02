import { useAppStore } from "../../store/AppContext";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, ReferenceLine } from "recharts";
import { format } from "date-fns";
import { TrendingUp, Activity } from "lucide-react";

export function CandlestickChart() {
  const { state } = useAppStore();
  const { currentInstrument, marketState, signalState } = state;
  const { bars, ema50, ema200 } = marketState;
  const signal = signalState.signal;

  if (bars.length === 0) {
    return (
      <div className="apple-glass rounded-3xl p-6 border border-slate-850 flex flex-col items-center justify-center min-h-[350px]">
        <Activity className="text-gold animate-pulse mb-3" size={24} />
        <span className="text-xs text-slate-500 font-mono">WAITING FOR PRICE FEEDS...</span>
      </div>
    );
  }

  // Map data specifically for Recharts.
  // Recharts needs EMA alignment matching our 120 size.
  // Remember: `ema50` arrays contain computed values. Since they are computed chronologically,
  // we align them with the bars! Let's slice/map carefully:
  const chartData = bars.map((bar, i) => {
    // Math indicators align from the end:
    const ema50Val = ema50[i] || null;
    const ema200Val = ema200[i] || null;

    return {
      timeLabel: format(new Date(bar.time), "HH:mm"),
      price: bar.close,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
      ema50: ema50Val ? parseFloat(ema50Val.toFixed(currentInstrument.decimals)) : null,
      ema200: ema200Val ? parseFloat(ema200Val.toFixed(currentInstrument.decimals)) : null,
    };
  });

  // Fetch ORB bracket details
  const orbHigh = signal?.orbBracket?.high || null;
  const orbLow = signal?.orbBracket?.low || null;
  const isOrbFormed = signal?.orbBracket?.isFormed || false;

  const currentPrice = marketState.currentPrice;
  const decimals = currentInstrument.decimals;

  return (
    <div className="apple-glass rounded-3xl p-5 flex flex-col border border-slate-800/80 shadow-lg min-h-[400px]">
      
      {/* Header pricing details */}
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white tracking-wide">{currentInstrument.name} (1m Interval)</span>
            <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase mt-0.5">
              Live Chart overlays · GMT+2 CAT
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xl md:text-2xl font-black font-mono text-white tracking-tight">
            {currentPrice.toFixed(decimals)}
          </span>
          <span className="block text-[9px] text-slate-400 font-mono mt-0.5">
            SPREAD: <span className="text-gold">0.4 pips</span>
          </span>
        </div>
      </div>

      {/* Recharts Area Container */}
      <div className="flex-1 w-full h-[280px] font-mono text-[10px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <XAxis dataKey="timeLabel" stroke="#334155" tickLine={false} dy={5} />
            <YAxis
              domain={["auto", "auto"]}
              stroke="#334155"
              tickLine={false}
              orientation="right"
              tickFormatter={(v) => v.toFixed(decimals === 1 ? 0 : 1)}
            />

            {/* Custom Interactive Tooltip */}
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="apple-glass rounded-xl p-3 border border-slate-800 shadow-2xl font-mono text-[10px] text-slate-300 space-y-1">
                      <p className="text-white font-bold mb-1 border-b border-slate-800 pb-1">{data.timeLabel}</p>
                      <p className="flex justify-between gap-4">
                        <span>PRICE:</span>
                        <span className="text-white font-bold">{data.price.toFixed(decimals)}</span>
                      </p>
                      {data.ema50 && (
                        <p className="flex justify-between gap-4 text-sky-400">
                          <span>EMA-50:</span>
                          <span>{data.ema50.toFixed(decimals)}</span>
                        </p>
                      )}
                      {data.ema200 && (
                        <p className="flex justify-between gap-4 text-amber-500">
                          <span>EMA-200:</span>
                          <span>{data.ema200.toFixed(decimals)}</span>
                        </p>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Gradient Close Area */}
            <Area type="monotone" dataKey="price" stroke="#D4AF37" strokeWidth={1.5} fillOpacity={1} fill="url(#colorPrice)" />

            {/* Indicator Overlays */}
            <Line type="monotone" dataKey="ema50" stroke="#0ea5e9" strokeWidth={1} dot={false} activeDot={false} />
            <Line type="monotone" dataKey="ema200" stroke="#f59e0b" strokeWidth={1} dot={false} activeDot={false} />

            {/* ORB Bracket Boundaries (Dashed Dashes) */}
            {orbHigh && (
              <ReferenceLine
                y={orbHigh}
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth={1}
                label={{ value: "ORB HIGH", fill: "#10b981", position: "left", fontSize: 8 }}
              />
            )}
            {orbLow && (
              <ReferenceLine
                y={orbLow}
                stroke="#ef4444"
                strokeDasharray="4 4"
                strokeWidth={1}
                label={{ value: "ORB LOW", fill: "#ef4444", position: "left", fontSize: 8 }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend Block */}
      <div className="mt-4 pt-3 border-t border-slate-800/50 flex flex-wrap gap-4 items-center text-[9px] text-slate-500 font-mono">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-[1.5px] bg-[#D4AF37]"></div>
          <span className="text-slate-350">Close Price</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-[1px] bg-sky-500"></div>
          <span className="text-sky-400">EMA-50 (Trend Filter)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-[1px] bg-amber-500"></div>
          <span className="text-amber-500">EMA-200 (Baseline)</span>
        </div>
        {isOrbFormed && (
          <div className="flex items-center gap-1.5 ml-auto">
            <TrendingUp size={11} className="text-green-400" />
            <span className="text-green-400">ORB Bracket Active</span>
          </div>
        )}
      </div>
    </div>
  );
}
