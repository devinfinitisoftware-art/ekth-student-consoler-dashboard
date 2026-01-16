// src/hooks/usePersonalInformation.ts
import { useState } from 'react'
import { api } from '../../../utils/axiosInstance'

export interface Address {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface PersonalInformationData {
  firstName: string
  lastName: string
  phone: string
  backupEmail: string
  address: string | Address  // Updated to accept both string and object
  twoFactorEnabled: boolean
}

export const usePersonalInformation = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updatePersonalInformation = async (data: PersonalInformationData): Promise<{success: boolean, error: string | null}> => {
    try {
      setLoading(true)
      setError(null)

     await api.patch('/v1/users/me/personal', data)
      
      return { success: true, error: null }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to update personal information'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    updatePersonalInformation
  }
}