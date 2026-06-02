import { AppProvider, useAppStore } from "./store/AppContext";
import { Header } from "./components/layout/Header";
import { SignalCard } from "./components/signal/SignalCard";
import { SessionTimerPanel } from "./components/session/SessionTimerPanel";
import { OrbTracker } from "./components/session/OrbTracker";
import { CandlestickChart } from "./components/chart/CandlestickChart";
import { EconomicCalendarWidget } from "./components/calendar/EconomicCalendarWidget";
import { SentimentGauge } from "./components/sentiment/SentimentGauge";
import { LockoutBanner } from "./components/shared/LockoutBanner";

// Sub-hooks triggering
import { useMarketData } from "./hooks/useMarketData";
import { useEconomicCalendar } from "./hooks/useEconomicCalendar";
import { useNewsSentiment } from "./hooks/useNewsSentiment";
import { useSignalEngine } from "./hooks/useSignalEngine";

function DashboardContent() {
  // Trigger hook orchestrations in background
  useMarketData();
  useEconomicCalendar();
  useNewsSentiment();
  useSignalEngine();

  const { state } = useAppStore();
  const { signalState } = state;
  const signal = signalState.signal;
  const loading = signalState.loading;

  return (
    <div className="flex flex-col min-h-screen bg-[#06080F]">
      {/* Top Header Panel */}
      <Header />

      {/* Main Container Layout */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 md:px-6 py-6 flex flex-col gap-6">
        
        {/* Safety Override Lockout Notice */}
        {signal && signal.lockoutInfo.isLocked && (
          <LockoutBanner lockout={signal.lockoutInfo} />
        )}

        {/* Dynamic Responsive 12-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SIDEBAR: Trade signals, brackets, clocks (Col-span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Focal Signal card */}
            <SignalCard signal={signal} loading={loading} />

            {/* Breakout Bracket levels */}
            <OrbTracker />

            {/* Timers countdowns */}
            <SessionTimerPanel />
          </div>

          {/* RIGHT SIDEBAR: Charts, schedules, news sentiment (Col-span 7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Smooth Pricing area and EMA overlays */}
            <CandlestickChart />

            {/* Bottom Widgets Split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Timeline Macro announcements */}
              <EconomicCalendarWidget />

              {/* Polarity headlines dial */}
              <SentimentGauge />
            </div>
          </div>
        </div>
      </main>

      {/* Sleek bottom developer copyright info */}
      <footer className="border-t border-slate-900 bg-[#080B11] py-4 text-center text-[10px] text-slate-600 font-mono">
        © 2026 ANTIGRAVITY FINANCIAL TECHNOLOGIES LTD • AFRICA/WINDHOEK GMT+2 • UNLIMITED DEPLOYMENT SPA
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}
