import { useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import useStore from '../store/useStore';
import { fetchAstronauts } from '../api/issApi';

export function useAstros() {
  const {
    astronauts,
    astronautsLoading,
    astronautsError,
    setAstronauts,
    setAstronautsLoading,
    setAstronautsError,
  } = useStore();

  const fetchData = useCallback(async (showToast = false) => {
    setAstronautsLoading(true);
    try {
      const data = await fetchAstronauts();
      setAstronauts(data.people);
      if (showToast) {
        toast.success(`${data.number} people currently in space`);
      }
    } catch (error) {
      setAstronautsError(error.message);
      if (showToast) {
        toast.error('Failed to load astronaut data');
      }
    } finally {
      setAstronautsLoading(false);
    }
  }, [setAstronauts, setAstronautsLoading, setAstronautsError]);

  const refresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  return {
    astronauts,
    astronautsLoading,
    astronautsError,
    refresh,
  };
}
