import { useAppStore } from "../../store/AppContext";
import { SET_SENTIMENT_BIAS } from "../../store/actions";
import { Globe, AlertCircle, RefreshCw } from "lucide-react";

export function SentimentGauge() {
  const { state, dispatch } = useAppStore();
  const { sentimentState, isDemoMode, sentimentBias } = state;
  const { articles, score, loading } = sentimentState;

  // Map score from [-1, 1] to [0, 100] for visual slider progress
  const percent = ((score.score + 1) / 2) * 100;

  const getStatusColor = (lbl: string) => {
    if (lbl === "POSITIVE") return "text-green-400 bg-green-950/30 border-green-800/40";
    if (lbl === "NEGATIVE") return "text-red-400 bg-red-950/30 border-red-800/40";
    return "text-slate-400 bg-slate-900/40 border-slate-800";
  };

  const getGaugeColor = (val: number) => {
    if (val > 0.3) return "bg-green-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]";
    if (val < -0.3) return "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]";
    return "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]";
  };

  return (
    <div className="apple-glass rounded-2xl p-5 flex flex-col gap-4 border border-slate-800/80 shadow-lg h-full justify-between">
      
      {/* Title block */}
      <div className="flex justify-between items-center border-b border-slate-800/50 pb-3">
        <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
          <Globe className="text-gold" size={14} /> Financial News Sentiment Engine
        </h2>
        
        {/* Sentiment Status Badge */}
        <span className={`text-[9px] font-bold border px-2.5 py-0.5 rounded-full tracking-widest font-mono ${getStatusColor(score.label)}`}>
          {score.label}
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-10">
          <RefreshCw className="text-gold animate-spin mb-2" size={20} />
          <span className="text-[10px] text-slate-500 font-mono">SCORING HEADLINES...</span>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Visual Gauge Bar */}
          <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex justify-between items-center text-xs font-mono text-slate-400">
              <span>Macro Polarity:</span>
              <span className="text-white font-bold text-sm">{(score.score).toFixed(2)}</span>
            </div>

            {/* Slider track */}
            <div className="w-full h-3 bg-slate-900 rounded-full relative overflow-hidden">
              {/* Midpoint line */}
              <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-slate-700"></div>
              {/* Colored score indicator */}
              <div
                className={`absolute top-0 bottom-0 h-full transition-all duration-500 ${getGaugeColor(score.score)}`}
                style={{
                  left: score.score >= 0 ? "50%" : `${percent}%`,
                  right: score.score >= 0 ? `${100 - percent}%` : "50%",
                }}
              ></div>
            </div>

            <div className="flex justify-between text-[8px] font-mono text-slate-500 uppercase">
              <span>BEARISH SLUMP (-1.0)</span>
              <span>NEUTRAL (0)</span>
              <span>BULLISH SURGE (+1.0)</span>
            </div>
          </div>

          {/* Interactive Bias Controller (Only visible in Demo Mode!) */}
          {isDemoMode && (
            <div className="border border-slate-800/80 rounded-xl p-3 bg-slate-950/20">
              <span className="block text-[8px] text-slate-500 uppercase tracking-widest font-mono font-bold mb-2">
                DEVELOPER DEMO CONTROLS (TRIGGER NEWS BIAS)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["POSITIVE", "NEUTRAL", "NEGATIVE"] as const).map((bias) => (
                  <button
                    key={bias}
                    onClick={() => dispatch({ type: SET_SENTIMENT_BIAS, payload: bias })}
                    className={`text-[9px] font-mono font-bold py-1 px-2 rounded-lg border transition-all duration-300 ${
                      sentimentBias === bias
                        ? "bg-slate-900 border-gold/40 text-gold shadow-md"
                        : "bg-slate-950/40 border-slate-850 text-slate-500 hover:text-slate-400"
                    }`}
                  >
                    {bias}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Parsed Articles List */}
          <div className="space-y-2">
            <span className="block text-[9px] text-slate-500 uppercase tracking-wider font-mono font-semibold">
              Keywords Polarity Timeline ({articles.length} stories scanned)
            </span>
            
            <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1">
              {articles.map((art, i) => {
                const words = (art.title + " " + art.description).toLowerCase().split(/\W+/);
                const posHits = words.filter(w => ["bullish", "rally", "surge", "gain", "breakout", "strong", "recovery", "growth", "beat", "uptick"].includes(w));
                const negHits = words.filter(w => ["bearish", "crash", "slump", "decline", "recession", "weak", "plunge", "miss", "downturn"].includes(w));

                return (
                  <div key={i} className="bg-slate-950/30 border border-slate-900 rounded-lg p-2.5 flex flex-col gap-1">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[11px] font-semibold text-slate-200 leading-normal line-clamp-1">
                        {art.title}
                      </span>
                      {posHits.length > negHits.length && <span className="text-[8px] text-green-400 font-bold font-mono">▲ BULL</span>}
                      {negHits.length > posHits.length && <span className="text-[8px] text-red-400 font-bold font-mono">▼ BEAR</span>}
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{art.description}</p>
                    <span className="text-[8px] text-slate-500 font-mono self-end uppercase mt-1">{art.source}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Lexicon info caption */}
      <div className="flex gap-2 items-start border-t border-slate-800/50 pt-3 mt-1">
        <AlertCircle className="text-slate-500 mt-0.5 shrink-0" size={13} />
        <p className="text-[9px] text-slate-505 font-mono leading-normal text-slate-500">
          Composite sentiment scoring above 0.3 permits LONG buys, while values below -0.5 impose a strict safety override blocking LONG entries.
        </p>
      </div>
    </div>
  );
}
