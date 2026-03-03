import { useState, useEffect, useCallback } from 'react';

const POLL_INTERVAL = 5 * 60 * 1000; // 5 minutes

export function useAppleNews() {
  const [news, setNews] = useState([]);
  const [leadership, setLeadership] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [newsRes, leadershipRes] = await Promise.all([
        fetch('/api/news'),
        fetch('/api/leadership'),
      ]);

      if (!newsRes.ok) throw new Error('Failed to fetch news');
      if (!leadershipRes.ok) throw new Error('Failed to fetch leadership');

      const newsData = await newsRes.json();
      const leadershipData = await leadershipRes.json();

      setNews(Array.isArray(newsData) ? newsData : []);
      setLeadership(Array.isArray(leadershipData) ? leadershipData : []);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { news, leadership, loading, error, lastUpdated, refresh: fetchData };
}
