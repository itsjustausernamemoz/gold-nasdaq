export interface NewsArticle {
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: number; // UTC timestamp ms
}

export interface SentimentScore {
  score: number; // -1 to 1
  label: "POSITIVE" | "NEGATIVE" | "NEUTRAL";
}
