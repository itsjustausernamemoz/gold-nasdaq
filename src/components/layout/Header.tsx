import React, { useState, useEffect } from "react";
import { useAppStore } from "../../store/AppContext";
import { SET_INSTRUMENT, SET_API_KEYS } from "../../store/actions";
import { INSTRUMENTS } from "../../config/instruments";
import { getWindhoekTimeString } from "../../engines/timezone/windhoekClock";
import { Settings, Globe, ShieldAlert, Cpu } from "lucide-react";

export function Header() {
  const { state, dispatch } = useAppStore();
  const { currentInstrument, isDemoMode, apiKeys } = state;

  const [timeStr, setTimeStr] = useState(getWindhoekTimeString());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // API Form State
  const [twelveDataKey, setTwelveDataKey] = useState(apiKeys.twelveData);
  const [finnhubKey, setFinnhubKey] = useState(apiKeys.finnhub);
  const [newsApiKey, setNewsApiKey] = useState(apiKeys.newsApi);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeStr(getWindhoekTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update form state if global keys change
  useEffect(() => {
    setTwelveDataKey(apiKeys.twelveData);
    setFinnhubKey(apiKeys.finnhub);
    setNewsApiKey(apiKeys.newsApi);
  }, [apiKeys]);

  const handleSaveKeys = (e: React.FormEvent) => {
    e.preventDefault();
    const newKeys = {
      twelveData: twelveDataKey.trim(),
      finnhub: finnhubKey.trim(),
      newsApi: newsApiKey.trim(),
    };
    dispatch({ type: SET_API_KEYS, payload: newKeys });
    setIsSettingsOpen(false);
  };

  const handleResetToDemo = () => {
    setTwelveDataKey("");
    setFinnhubKey("");
    setNewsApiKey("");
    dispatch({
      type: SET_API_KEYS,
      payload: { twelveData: "", finnhub: "", newsApi: "" }
    });
    setIsSettingsOpen(false);
  };

  return (
    <header className="border-b border-slate-800/80 bg-[#0A0D14]/90 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
      {/* Brand Logo & Live Clocks */}
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight text-white">
              ANTIGRAVITY <span className="text-gold font-light">FX</span>
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full border border-slate-700 bg-slate-900/60 text-slate-400 font-mono">
              v1.0
            </span>
          </div>
          <p className="text-xs text-slate-500 tracking-wide uppercase">Forex & Indices Signal Platform</p>
        </div>

        <div className="h-8 w-[1px] bg-slate-800 hidden md:block"></div>

        {/* Live Windhoek Time CAT */}
        <div className="flex items-center gap-2 bg-slate-900/40 border border-slate-800/50 rounded-lg px-3 py-1 text-slate-300 font-mono text-sm">
          <Globe className="text-gold animate-pulse" size={14} />
          <span>WINDHOEK CAT:</span>
          <span className="font-semibold text-white tracking-widest">{timeStr}</span>
        </div>
      </div>

      {/* Instrument Navigation Tabs */}
      <div className="flex items-center bg-slate-950 border border-slate-850 p-1 rounded-xl">
        {INSTRUMENTS.map((inst) => {
          const isActive = currentInstrument.id === inst.id;
          return (
            <button
              key={inst.id}
              onClick={() => dispatch({ type: SET_INSTRUMENT, payload: inst })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                isActive
                  ? "bg-slate-900 text-white shadow-lg border border-slate-800/60"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={isActive ? "text-gold font-bold" : "text-slate-600"}>⬡</span>
                <span>{inst.ticker}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Utility Toolbar */}
      <div className="flex items-center gap-3">
        {/* Demo Mode Status Pill */}
        {isDemoMode ? (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-900/40 bg-amber-950/20 text-amber-400 font-mono text-xs">
            <Cpu size={12} className="animate-spin" />
            <span>DEMO MODE ACTIVE</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-green-900/40 bg-green-950/20 text-green-400 font-mono text-xs">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping"></div>
            <span>LIVE FED STREAM</span>
          </div>
        )}

        {/* Settings Button */}
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="p-2 rounded-lg border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white hover:border-slate-700 transition-all duration-300"
          title="Configure API Keys"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Glass Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="apple-glass rounded-2xl w-full max-w-md p-6 overflow-hidden border border-slate-800 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Settings className="text-gold" size={18} /> Configuration Settings
              </h3>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveKeys} className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Twelve Data API Key
                </label>
                <input
                  type="password"
                  value={twelveDataKey}
                  onChange={(e) => setTwelveDataKey(e.target.value)}
                  placeholder="Paste TwelveData key..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-gold/60"
                />
                <p className="text-[10px] text-slate-500 mt-1">Feeds historical candle bars for XAU/USD & NAS100.</p>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Finnhub.io API Key
                </label>
                <input
                  type="password"
                  value={finnhubKey}
                  onChange={(e) => setFinnhubKey(e.target.value)}
                  placeholder="Paste Finnhub key..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-gold/60"
                />
                <p className="text-[10px] text-slate-500 mt-1">Feeds live economic calendar schedules to check news lockouts.</p>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  NewsAPI.org Key
                </label>
                <input
                  type="password"
                  value={newsApiKey}
                  onChange={(e) => setNewsApiKey(e.target.value)}
                  placeholder="Paste NewsAPI key..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-gold/60"
                />
                <p className="text-[10px] text-slate-500 mt-1">Feeds macroeconomic articles to evaluate text polarity scoring.</p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="submit"
                  className="w-full bg-gold hover:bg-gold/80 active:bg-gold-dark text-black font-bold py-2 rounded-lg text-sm transition-all duration-300 shadow-md"
                >
                  Save & Establish Feeds
                </button>
                <button
                  type="button"
                  onClick={handleResetToDemo}
                  className="w-full bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-300 font-medium py-2 rounded-lg text-sm transition-all duration-300"
                >
                  Restore Free Demo Mode
                </button>
              </div>
            </form>

            <div className="mt-4 flex gap-2 items-start border-t border-slate-800 pt-3">
              <ShieldAlert className="text-amber-500 shrink-0 mt-0.5" size={14} />
              <p className="text-[10px] text-slate-500 leading-relaxed">
                API keys are loaded only into your local client sessionStorage budget controls and are never uploaded to any remote server.
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
