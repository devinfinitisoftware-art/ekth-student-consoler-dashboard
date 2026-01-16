import { useState } from 'react';
import { showSuccessToast, showErrorToast } from '../../../utils/toastConfig';
import { api } from '../../../utils/axiosInstance';

interface LoginData {
  email: string;
  password: string;
}

interface User {
  _id: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
}

interface LoginResponse {
  user: User;
  accessToken: string;
}

export const useAuthApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (loginData: LoginData): Promise<LoginResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/v1/auth/login", loginData);
      
      // showSuccessToast("Login successful!");
      return response.data;

    } catch (err: any) {
      const errorMessage = err.response?.data?.message || "Login failed";
      setError(errorMessage);
      showErrorToast(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    login,
    loading,
    error,
    clearError: () => setError(null)
  };
};