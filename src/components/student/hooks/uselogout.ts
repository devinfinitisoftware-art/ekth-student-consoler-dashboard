import { useState } from 'react';
import { api } from '../../../utils/axiosInstance';
import { UserTokenManager } from '../../../utils/tokenManager';

interface UseLogoutResult {
  logout: () => Promise<void>;
  isLoggingOut: boolean;
  error: string | null;
}

export const useLogout = (): UseLogoutResult => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = async (): Promise<void> => {
    setIsLoggingOut(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('accessToken');

      if (!token) {
        throw new Error('No access token found');
      }

      await api.post(
        `/v1/auth/logout`,
        {},
        {
          headers: {
            Authorization: token, 
          },
        }
      );
    } catch (err: any) {
      setError(err.response?.data?.message || 'Logout failed');
      console.error('Logout error:', err);
    } finally {
      // Always clear local storage regardless of API call success/failure
      // localStorage.removeItem('accessToken');
      // localStorage.removeItem('userRole');
      // localStorage.removeItem('user');
      UserTokenManager.clearAll();
      setIsLoggingOut(false);
    }
  };

  return { logout, isLoggingOut, error };
};
