// src/hooks/useUserData.ts
import { useState, useCallback, useEffect } from 'react'
import { api } from '../../../utils/axiosInstance'

export interface Address {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface UserData {
  _id: string
  userId: string
  firstName: string
  lastName: string
  email: string
  backupEmail: string
  phone: string
  address: string | Address  // Updated to accept both string and object
  twoFactorEnabled: boolean
}

export const useUserData = () => {
  const [userData, setUserData] = useState<UserData>({
    _id: '',
    userId: '',
    firstName: '',
    lastName: '',
    email: '',
    backupEmail: '',
    phone: '',
    address: '',
    twoFactorEnabled: false
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUserData = useCallback(async (): Promise<{data: UserData | null, error: string | null}> => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get('/v1/users/me')
      
      const userData = {
        _id: response.data._id || '',
        userId: response.data._id || '', // Using _id as userId
        firstName: response.data.firstName || '',
        lastName: response.data.lastName || '',
        email: response.data.email || '',
        backupEmail: response.data.backupEmail || '',
        phone: response.data.phone || '',
        address: response.data.address || '', // This can be string or object
        twoFactorEnabled: response.data.twoFactorEnabled || false
      }
      
      setUserData(userData)
      return { data: userData, error: null }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to fetch user data'
      setError(errorMessage)
      return { data: null, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUserData()
  }, [fetchUserData])

  return {
    userData,
    loading,
    error,
    refetch: fetchUserData
  }
}