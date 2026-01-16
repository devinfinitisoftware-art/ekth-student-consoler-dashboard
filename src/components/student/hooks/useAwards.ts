// src/hooks/useAwards.ts
import { useState, useEffect } from 'react';
import { Award, studentApi } from './useStudentApi';

interface UseAwardsResult {
  awards: Award[];
  updateAwards: (awards: Award[]) => Promise<void>;
  loading: boolean;
  error: string | null;
  refetchAwards: () => Promise<void>;
}

export const useAwards = (): UseAwardsResult => {
  const [awards, setAwards] = useState<Award[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch awards on mount
  const fetchAwards = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const userData = await studentApi.getMe();
      
      const userAwards = userData.awards || userData.profile?.awards || [];
      
      const formattedAwards: Award[] = userAwards.map((award: any) => ({
        title: award.title,
        description: award.description || '',
        date: new Date(award.date)
      }));
      
      setAwards(formattedAwards);
      
    } catch (err: any) {
      console.error('Failed to fetch awards:', err);
      const errorMessage = err.response?.data?.error 
        || err.response?.data?.message 
        || err.message 
        || 'Failed to fetch awards';
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateAwards = async (newAwards: Award[]): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const payload = {
        awards: newAwards.map(award => ({
          title: award.title,
          description: award.description || '',
          date: award.date.toISOString()
        }))
      };

      console.log('Sending payload to API:', JSON.stringify(payload, null, 2));
      const result = await studentApi.updateProfile(payload);
      console.log('API response success:', result);
      
      // Update local state after successful API call
      setAwards(newAwards);
      
    } catch (err: any) {
      console.error('Full error object:', err);
      console.error('Complete error response:', JSON.stringify(err.response?.data, null, 2));
      
      // Log the specific validation errors
      if (err.response?.data?.details?.fieldErrors) {
        console.error('Field validation errors:', err.response.data.details.fieldErrors);
      }
      if (err.response?.data?.details?.formErrors) {
        console.error('Form validation errors:', err.response.data.details.formErrors);
      }
      
      const errorMessage = err.response?.data?.error 
        || err.response?.data?.message 
        || err.message 
        || 'Failed to update awards';
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch awards when component mounts
  useEffect(() => {
    fetchAwards();
  }, []);

  return { 
    awards, 
    updateAwards, 
    loading, 
    error,
    refetchAwards: fetchAwards 
  };
};