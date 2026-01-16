import { useState, useEffect } from 'react';
import { api } from '../../../utils/axiosInstance';

interface Address {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface UserProfile {
  _id?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  backupEmail?: string;
  twoFactorEnabled?: boolean;
  address?: Address; // Changed from string to Address object
}

export const useUserProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔹 Fetch user profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get('/v1/users/me');

      if (!response.data) {
        throw new Error(`Failed to fetch profile: ${response.status}`);
      }

      setProfile(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch profile');
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Update personal info
  const updatePersonalInfo = async (personalData: Partial<UserProfile>) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.patch('/v1/users/me/personal', personalData);

      setProfile(response.data);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update profile');
      console.error('Error updating profile:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  return {
    profile,
    loading,
    error,
    updatePersonalInfo,
    refetch: fetchProfile,
  };
};