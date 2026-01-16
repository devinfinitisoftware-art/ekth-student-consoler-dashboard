// src/hooks/useCounselorApi.ts - DEBUG VERSION
import { useState, useCallback } from 'react'
import { api } from '../../../utils/axiosInstance'

export interface CounselorData {
  bio?: string
  degree?: string
  subjects?: string[]
  hourlyRate?: number
  topPlacedColleges?: string[]
  certificationsAwards?: string[]
  specializedServices?: string[]
}

export const useCounselorApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCounselorData = useCallback(async (): Promise<{data: CounselorData | null, error: string | null}> => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get('/v1/users/me')
      
      // console.log('Raw response from /me:', response.data)
      
      // Ensure we return the data in the correct structure
      const counselorData = response.data || {}
      return { 
        data: {
          bio: counselorData.bio || "",
          degree: counselorData.degree || "",
          subjects: counselorData.subjects || [],
          hourlyRate: counselorData.hourlyRate || 0,
          topPlacedColleges: counselorData.topPlacedColleges || [],
          certificationsAwards: counselorData.certificationsAwards || [],
          specializedServices: counselorData.specializedServices || []
        }, 
        error: null 
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to fetch profile data'
      setError(errorMessage)
      return { data: null, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  const updateCounselorData = useCallback(async (data: CounselorData): Promise<{success: boolean, error: string | null}> => {
    try {
      setLoading(true)
      setError(null)
      
      console.log('RAW DATA RECEIVED:', data)
      console.log('subjects type:', typeof data.subjects, Array.isArray(data.subjects))
      console.log('subjects value:', data.subjects)
      console.log('topPlacedColleges type:', typeof data.topPlacedColleges, Array.isArray(data.topPlacedColleges))
      console.log('topPlacedColleges value:', data.topPlacedColleges)
      console.log('certificationsAwards type:', typeof data.certificationsAwards, Array.isArray(data.certificationsAwards))
      console.log('certificationsAwards value:', data.certificationsAwards)
      console.log('specializedServices type:', typeof data.specializedServices, Array.isArray(data.specializedServices))
      console.log('specializedServices value:', data.specializedServices)
      
      // Clean and validate the data before sending
      const updatePayload = {
        bio: data.bio?.trim() || "",
        degree: data.degree?.trim() || "",
        subjects: Array.isArray(data.subjects) ? data.subjects.filter(s => s && s.trim()) : [],
        hourlyRate: Number(data.hourlyRate) || 0,
        topPlacedColleges: Array.isArray(data.topPlacedColleges) ? data.topPlacedColleges.filter(c => c && c.trim()) : [],
        certificationsAwards: Array.isArray(data.certificationsAwards) ? data.certificationsAwards.filter(c => c && c.trim()) : [],
        specializedServices: Array.isArray(data.specializedServices) ? data.specializedServices.filter(s => s && s.trim()) : []
      }
      

      // CRITICAL FIX: Explicitly set Content-Type header
      const response = await api.patch('/v1/users/me/counselor', updatePayload, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
      
      console.log('Update successful - Response:', response.data)
      console.log('Response subjects:', response.data?.subjects)
      console.log('Response topPlacedColleges:', response.data?.topPlacedColleges)
      
      return { success: true, error: null }
    } catch (err: any) {
      console.error('Update error:', err)
      console.error('Error response:', err.response?.data)
      console.error('Error status:', err.response?.status)
      console.error('Error config:', err.config)
      const errorMessage = err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to update profile'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    fetchCounselorData,
    updateCounselorData,
  }
}