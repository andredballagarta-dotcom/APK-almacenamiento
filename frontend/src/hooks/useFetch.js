import { useCallback, useEffect, useState } from 'react';
import api from '../api/client';
export function useFetch(url, deps = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refetch = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await api.get(url); setData(response.data); }
    catch (err) { setError(err.response?.data?.message || 'Error al cargar datos'); }
    finally { setLoading(false); }
  }, [url]);
  useEffect(() => { refetch(); }, [refetch, ...deps]);
  return { data, setData, loading, error, refetch };
}
