import { useEffect } from "react";
import { useAppStore } from "../store/AppContext";
import { UPDATE_NEWS_SENTIMENT } from "../store/actions";
import { fetchNewsArticles } from "../services/api/newsApiClient";
import { generateMockNewsArticles } from "../services/api/mockDataGenerator";
import { aggregateSentiment } from "../engines/sentiment/sentimentEngine";

export function useNewsSentiment() {
  const { state, dispatch } = useAppStore();
  const { currentInstrument, isDemoMode, apiKeys, sentimentBias } = state;

  useEffect(() => {
    let active = true;

    const loadSentiment = async () => {
      dispatch({ type: UPDATE_NEWS_SENTIMENT, payload: { loading: true, error: null } });
      try {
        if (isDemoMode) {
          // Generate mock news with specific lexicon terms based on sentimentBias
          const articles = generateMockNewsArticles(currentInstrument.id, sentimentBias);
          const score = aggregateSentiment(articles);

          if (active) {
            dispatch({
              type: UPDATE_NEWS_SENTIMENT,
              payload: { articles, score, loading: false }
            });
          }
        } else {
          // Fetch live news (Keyword queries: e.g. "gold commodity" or "nasdaq market")
          const keyword = currentInstrument.id === "gold" ? "gold commodity" : "nasdaq market";
          const articles = await fetchNewsArticles(keyword, apiKeys.newsApi);
          const score = aggregateSentiment(articles);

          if (active) {
            dispatch({
              type: UPDATE_NEWS_SENTIMENT,
              payload: { articles, score, loading: false }
            });
          }
        }
      } catch (err: any) {
        if (active) {
          dispatch({
            type: UPDATE_NEWS_SENTIMENT,
            payload: { error: err.message || "Failed to load sentiment", loading: false }
          });
        }
      }
    };

    loadSentiment();

    // Poll every 10 minutes (600000ms) for fresh headlines
    const interval = setInterval(loadSentiment, 600_000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [currentInstrument, isDemoMode, apiKeys.newsApi, sentimentBias]);
}
