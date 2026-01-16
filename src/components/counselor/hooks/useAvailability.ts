// hooks/useAvailability.ts
import { useState, useCallback } from 'react';
import { api } from '../../../utils/axiosInstance';

export interface WeeklySlot {
  dow: number; // 1-7 (Monday-Sunday)
  startMin: number; // minutes from midnight (540 = 9:00 AM)
  endMin: number; // minutes from midnight (960 = 4:00 PM)
  tz: string;
}

export interface AvailabilityData {
  weekly: WeeklySlot[];
  slotSizeMin: number;
}

export const useAvailability = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [myAvailability, setMyAvailability] = useState<AvailabilityData | null>(null);

  // Fetch current availability
  const getMyAvailability = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/v1/availability/get-my-availability');
      setMyAvailability(response.data);
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to fetch availability';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Update availability
  const upsertMyAvailability = useCallback(async (data: AvailabilityData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch('/v1/availability/me', data);
      setMyAvailability(response.data);
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to update availability';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    myAvailability,
    getMyAvailability,
    upsertMyAvailability,
  };
};