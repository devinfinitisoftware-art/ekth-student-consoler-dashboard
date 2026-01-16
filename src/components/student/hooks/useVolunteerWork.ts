// src/hooks/useVolunteerWork.ts
import { useState, useEffect } from 'react';
import { studentApi, VolunteerWork } from './useStudentApi';

interface UseVolunteerWorkResult {
  volunteerWork: VolunteerWork[];
  updateVolunteerWork: (volunteerWork: VolunteerWork[]) => Promise<void>;
  loading: boolean;
  error: string | null;
  refetchVolunteerWork: () => Promise<void>;
}

export const useVolunteerWork = (): UseVolunteerWorkResult => {
  const [volunteerWork, setVolunteerWork] = useState<VolunteerWork[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVolunteerWork = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const userData = await studentApi.getMe();

      const userVolunteer = userData.volunteerWork || userData.profile?.volunteerWork || [];

      const formattedVolunteer: VolunteerWork[] = userVolunteer.map((work: any) => ({
        org: work.org,
        role: work.role,
        description: work.description || '',
        date: work.date ? new Date(work.date) : new Date(),
      }));

      // Simple deep comparison to prevent unnecessary re-renders
      if (JSON.stringify(formattedVolunteer) !== JSON.stringify(volunteerWork)) {
        setVolunteerWork(formattedVolunteer);
      }
    } catch (err: any) {
      console.error('Failed to fetch volunteer work:', err);
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Failed to fetch volunteer work';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateVolunteerWork = async (newVolunteerWork: VolunteerWork[]): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const payload = {
        volunteerWork: newVolunteerWork.map((work) => ({
          org: work.org,
          role: work.role,
          description: work.description || '',
          date: work.date.toISOString(),
        })),
      };

      console.log('Sending volunteer work payload:', payload);
      const result = await studentApi.updateProfile(payload);
      console.log('API response:', result);

      // Update local state with the new data
      setVolunteerWork(newVolunteerWork);
    } catch (err: any) {
      console.error('API error:', err);
      const errorMessage =
        err.response?.data?.message || err.message || 'Failed to update volunteer work';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteerWork();
  }, []);

  return { volunteerWork, updateVolunteerWork, loading, error, refetchVolunteerWork: fetchVolunteerWork };
};