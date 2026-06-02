const POSITIVE_WORDS: Record<string, number> = {
  bullish: 0.8, rally: 0.7, surge: 0.7, gain: 0.6, breakout: 0.6,
  strong: 0.5, recovery: 0.5, growth: 0.5, beat: 0.6, uptick: 0.5,
  bull: 0.6, upside: 0.6, positive: 0.5, bounce: 0.4
};

const NEGATIVE_WORDS: Record<string, number> = {
  bearish: -0.8, crash: -0.9, slump: -0.7, decline: -0.6, recession: -0.8,
  weak: -0.5, plunge: -0.8, miss: -0.6, downturn: -0.6, bear: -0.6,
  downside: -0.6, negative: -0.5, drop: -0.4, fall: -0.4, panic: -0.7
};

export function scoreArticle(text: string): number {
  if (!text) return 0;
  const words = text.toLowerCase().split(/\W+/);
  let score = 0;
  let hits  = 0;

  for (const word of words) {
    if (POSITIVE_WORDS[word] !== undefined) { score += POSITIVE_WORDS[word]; hits++; }
    if (NEGATIVE_WORDS[word] !== undefined) { score += NEGATIVE_WORDS[word]; hits++; }
  }
  return hits > 0 ? score / hits : 0;  // normalised [-1, 1]
}

export function aggregateSentiment(articles: { title: string; description: string }[]) {
  if (articles.length === 0) return { score: 0, label: "NEUTRAL" as const };

  const scores = articles.map(a =>
    scoreArticle(`${a.title || ""} ${a.description || ""}`)
  );
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;

  const label = avg >  0.3 ? ("POSITIVE" as const)
              : avg < -0.3 ? ("NEGATIVE" as const)
              : ("NEUTRAL" as const);

  return { score: avg, label };
}
