// src/hooks/useForgotPassword.ts
import { useState } from 'react';
import { api } from '../../../utils/axiosInstance';
import { showSuccessToast, showErrorToast, showInfoToast } from '../../../utils/toastConfig';

interface ForgotPasswordData {
  email: string;
}

interface ResetPasswordData {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export const useForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const forgotPassword = async (data: ForgotPasswordData): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      await api.post('/v1/auth/password/forgot', data);
      showSuccessToast('If an account exists with this email, you will receive a password reset link.');
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to send reset email';
      setError(message);
      showErrorToast(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (data: ResetPasswordData): Promise<boolean> => {
    setLoading(true);
    setError(null);

    if (data.newPassword !== data.confirmPassword) {
      setError('Passwords do not match');
      showErrorToast('Passwords do not match');
      setLoading(false);
      return false;
    }

    try {
      await api.post('/v1/auth/password/reset', data);
      showSuccessToast('Password reset successfully! You can now login with your new password.');
      return true;
    } catch (err: any) {
      const errorType = err.response?.data?.error;
      let message = 'Failed to reset password';
      
      switch (errorType) {
        case 'MISMATCH':
          message = 'Passwords do not match';
          break;
        case 'INVALID_TOKEN':
          message = 'Invalid or expired reset link. Please request a new one.';
          break;
        case 'NOT_FOUND':
          message = 'User not found';
          break;
        default:
          message = err.response?.data?.message || 'Failed to reset password';
      }
      
      setError(message);
      showErrorToast(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    forgotPassword,
    resetPassword,
    loading,
    error,
  };
};