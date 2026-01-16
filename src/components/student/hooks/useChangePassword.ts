// src/hooks/useChangePassword.ts
import { useCallback, useState } from 'react';
import { api } from '../../../utils/axiosInstance';
import { showErrorToast, showSuccessToast, showWarningToast } from '../../../utils/toastConfig';

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}


export const useChangePassword = () => {
  const [loading, setLoading] = useState(false);

  const changePassword = useCallback(async (passwordData: ChangePasswordData): Promise<boolean> => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      showWarningToast("Please fill in all password fields");
      return false;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showErrorToast("New password and confirm password do not match");
      return false;
    }

    if (passwordData.newPassword.length < 6) {
      showWarningToast("Password must be at least 6 characters long");
      return false;
    }

    setLoading(true);
    try {
      await api.post('/v1/users/me/change-password', passwordData);
      showSuccessToast("Password changed successfully!");
      return true;
    } catch (error: any) {
      console.error('Password change error:', error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to change password";

      if (error.response?.data?.error === "UNAUTHORIZED") {
        showErrorToast("Current password is incorrect");
      } else if (error.response?.data?.error === "MISMATCH") {
        showErrorToast("New password and confirm password do not match");
      } else {
        showErrorToast(errorMessage);
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return { changePassword, loading };
};
