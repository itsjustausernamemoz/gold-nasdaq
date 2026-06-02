import { getCached, setCache } from "../cache/sessionStorageCache";
import type { NewsArticle } from "../../types/sentiment.types";
import { canMakeRequest, recordRequest } from "../cache/requestBudget";

const BASE = "https://newsapi.org/v2";
const NEWS_TTL = 10 * 60 * 1000; // 10 minutes

export async function fetchNewsArticles(
  keyword: string,
  apiKey: string
): Promise<NewsArticle[]> {
  if (!apiKey) throw new Error("NewsAPI Key is required");

  const cacheKey = `newsapi_${keyword}`;
  const cached = getCached<NewsArticle[]>(cacheKey);
  if (cached) return cached;

  if (!canMakeRequest("newsapi")) {
    throw new Error("NewsAPI daily request budget exhausted!");
  }

  // Construct query (e.g., "gold market" or "nasdaq stock")
  const query = encodeURIComponent(keyword);
  const url = `${BASE}/everything?q=${query}&sortBy=publishedAt&pageSize=15&apiKey=${apiKey}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    recordRequest("newsapi");
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.status === "error") throw new Error(json.message);

    const articles: NewsArticle[] = (json.articles || []).map((art: any) => ({
      title: art.title || "",
      description: art.description || "",
      source: art.source?.name || "Financial News",
      url: art.url || "",
      publishedAt: new Date(art.publishedAt).getTime() || Date.now()
    }));

    setCache(cacheKey, articles, NEWS_TTL);
    return articles;
  } catch (err) {
    clearTimeout(timeout);
    console.error(`[NewsAPI] Fetch news failed for ${keyword}:`, err);
    throw err;
  }
}
