// src/hooks/usePasswordApi.ts
import { useState, useCallback } from 'react'
import { api } from '../../../utils/axiosInstance'
import { showErrorToast, showSuccessToast } from '../../../utils/toastConfig'

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export const usePasswordApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changePassword = useCallback(async (data: ChangePasswordData): Promise<{success: boolean, error: string | null}> => {
    try {
      setLoading(true)
      setError(null)
      
      await api.post('/v1/users/me/change-password', data)
      
      showSuccessToast('Password changed successfully!')
      return { success: true, error: null }
    } catch (err: any) {
      console.error('Password change error:', err)
      
      let errorMessage = 'Failed to change password'
      
      if (err.response?.data?.error === 'MISMATCH') {
        errorMessage = 'New password and confirm password do not match'
      } else if (err.response?.data?.error === 'UNAUTHORIZED') {
        errorMessage = 'Current password is incorrect'
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      }
      
      setError(errorMessage)
      showErrorToast(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    changePassword,
  }
}