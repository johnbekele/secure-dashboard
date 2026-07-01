import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export default function useFetch(url, options = {}) {
  const { immediate = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (fetchUrl) => {
    const targetUrl = fetchUrl || url;
    if (!targetUrl) return;
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(targetUrl);
      setData(response.data);
      return response.data;
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'An error occurred';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (immediate && url) {
      fetchData();
    }
  }, [url, immediate, fetchData]);

  return { data, loading, error, refetch: fetchData };
}
