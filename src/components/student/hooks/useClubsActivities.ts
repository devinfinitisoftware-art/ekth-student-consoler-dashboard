// src/hooks/useClubsActivities.ts
import { useState, useEffect } from 'react';
import { ClubActivity, studentApi } from './useStudentApi';

interface UseClubsActivitiesResult {
  clubsActivities: ClubActivity[];
  updateClubsActivities: (clubsActivities: ClubActivity[]) => Promise<void>;
  loading: boolean;
  error: string | null;
  refetchClubsActivities: () => Promise<void>;
}

export const useClubsActivities = (): UseClubsActivitiesResult => {
  const [clubsActivities, setClubsActivities] = useState<ClubActivity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClubsActivities = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const userData = await studentApi.getMe();

      const userClubs = userData.clubsActivities || userData.profile?.clubsActivities || [];

      const formattedClubs: ClubActivity[] = userClubs.map((club: any) => ({
        name: club.name,
        position: club.position,
        description: club.description || '',
        date: club.date ? new Date(club.date) : new Date(),
      }));

      // Simple deep comparison to prevent unnecessary re-renders
      if (JSON.stringify(formattedClubs) !== JSON.stringify(clubsActivities)) {
        setClubsActivities(formattedClubs);
      }
    } catch (err: any) {
      console.error('Failed to fetch clubs and activities:', err);
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Failed to fetch clubs and activities';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateClubsActivities = async (newClubsActivities: ClubActivity[]): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const payload = {
        clubsActivities: newClubsActivities.map((club) => ({
          name: club.name,
          position: club.position,
          description: club.description || '',
          date: club.date.toISOString(),
        })),
      };

      console.log('Sending clubs activities payload:', payload);
      const result = await studentApi.updateProfile(payload);
      console.log('API response:', result);

      // Update local state with the new data
      setClubsActivities(newClubsActivities);
    } catch (err: any) {
      console.error('API error:', err);
      const errorMessage =
        err.response?.data?.message || err.message || 'Failed to update clubs and activities';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClubsActivities();
  }, []);

  return { 
    clubsActivities, 
    updateClubsActivities, 
    loading, 
    error, 
    refetchClubsActivities: fetchClubsActivities 
  };
};