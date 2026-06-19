import { useCallback } from 'react';
import apiClient from '../api/client';

export function useApi() {
  const get = useCallback(async <T,>(path: string, params?: Record<string, unknown>) => {
    const response = await apiClient.get<T>(path, { params });
    return response.data;
  }, []);

  const post = useCallback(async <T,>(path: string, body: unknown) => {
    const response = await apiClient.post<T>(path, body);
    return response.data;
  }, []);

  const put = useCallback(async <T,>(path: string, body: unknown) => {
    const response = await apiClient.put<T>(path, body);
    return response.data;
  }, []);

  const remove = useCallback(async <T,>(path: string) => {
    const response = await apiClient.delete<T>(path);
    return response.data;
  }, []);

  return { get, post, put, remove };
}
