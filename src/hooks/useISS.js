import { useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import useStore from '../store/useStore';
import { fetchISSPosition } from '../api/issApi';
import { reverseGeocode } from '../api/geocodingApi';
import { calculateSpeed } from '../utils/haversine';

const POLL_INTERVAL = 15000; // 15 seconds

export function useISS() {
  const {
    issPosition,
    issHistory,
    issSpeed,
    locationName,
    issLoading,
    issError,
    setISSPosition,
    addSpeedRecord,
    setLocationName,
    setISSLoading,
    setISSError,
  } = useStore();

  const intervalRef = useRef(null);

  const fetchPosition = useCallback(async (showToast = false) => {
    setISSLoading(true);
    try {
      const position = await fetchISSPosition();
      const prevHistory = useStore.getState().issHistory;

      setISSPosition(position);

      // Calculate speed if we have previous positions
      if (prevHistory.length > 0) {
        const lastPos = prevHistory[prevHistory.length - 1];
        const speed = calculateSpeed(lastPos, { ...position, timestamp: Date.now() });
        if (speed > 0 && speed < 50000) {
          addSpeedRecord(speed);
        }
      }

      // Reverse geocode
      try {
        const location = await reverseGeocode(position.latitude, position.longitude);
        setLocationName(location);
      } catch {
        // Non-critical, keep previous location
      }

      if (showToast) {
        toast.success('ISS position updated');
      }

      setISSError(null);
    } catch (error) {
      setISSError(error.message);
      if (showToast) {
        toast.error('Failed to fetch ISS position');
      }
    } finally {
      setISSLoading(false);
    }
  }, [setISSPosition, addSpeedRecord, setLocationName, setISSLoading, setISSError]);

  const refresh = useCallback(() => {
    fetchPosition(true);
  }, [fetchPosition]);

  useEffect(() => {
    fetchPosition(false);
    intervalRef.current = setInterval(() => fetchPosition(false), POLL_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchPosition]);

  return {
    issPosition,
    issHistory,
    issSpeed,
    locationName,
    issLoading,
    issError,
    refresh,
  };
}
