interface BudgetEntry {
  provider: string;
  count:    number;
  resetAt:  number;  // midnight UTC in ms
}

const DAILY_LIMITS: Record<string, number> = {
  twelvedata:   800,
  newsapi:      100,
  finnhub:      5000,  // per minute tracked separately
  alphaVantage: 25,
};

export function canMakeRequest(provider: string): boolean {
  const key   = `budget_${provider}`;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return true;
    const entry: BudgetEntry = JSON.parse(raw);
    if (Date.now() > entry.resetAt) {
      sessionStorage.removeItem(key);
      return true;
    }
    return entry.count < (DAILY_LIMITS[provider] ?? 100);
  } catch {
    return true;
  }
}

export function recordRequest(provider: string): void {
  const key   = `budget_${provider}`;
  const today = getMidnightUTC();
  try {
    const raw   = sessionStorage.getItem(key);
    const entry: BudgetEntry = raw
      ? JSON.parse(raw)
      : { provider, count: 0, resetAt: today };
    entry.count++;
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {}
}

function getMidnightUTC(): number {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
}
