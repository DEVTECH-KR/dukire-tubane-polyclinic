import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { PublicStats } from '../types/settings';

/**
 * Default stats used as fallback when the API is unavailable.
 * These match the hardcoded values previously used in static sections.
 */
const defaultStats: PublicStats = {
  departments: 13,
  doctors: 50,
  services: 6,
  patients: 15000,
  satisfaction: 98,
  yearsOfExperience: 10,
};

/**
 * Hook to fetch aggregated public stats from the backend.
 * Returns department/doctor/service counts and curated stats.
 * Cached in component state — one fetch per mount.
 */
export const usePublicStats = () => {
  const [stats, setStats] = useState<PublicStats>(defaultStats);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await api.get<PublicStats>('/settings/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to load public stats:', err);
      // Graceful fallback — use defaults so the UI never breaks
      setStats(defaultStats);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, isLoading };
};

export default usePublicStats;
