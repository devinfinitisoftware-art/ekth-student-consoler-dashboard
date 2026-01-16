// src/services/studentApi.ts
import { api } from '../../../utils/axiosInstance';

export interface Award {
  title: string;
  description: string;
  date: Date;
}

export interface VolunteerWork {
  org: string;
  role: string;
  description: string;
  date: Date;
}

export interface ClubActivity {
  name: string;
  position: string;
  description: string;
  date: Date;
}

export const studentApi = {
  updateProfile: async (profileData: any) => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      throw new Error('No access token found');
    }

    console.log('🔄 Making API call to /v1/users/me/profile');
    console.log('📦 Request payload:', JSON.stringify(profileData, null, 2));

    try {
      const response = await api.patch(
        `/v1/users/me/profile`,
        profileData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('✅ API response success:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ API Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data
        }
      });
      throw error;
    }
  },

  updateAcademic: async (academicData: any) => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      throw new Error('No access token found');
    }

    try {
      const response = await api.patch(
        `/v1/users/me/academic`,
        academicData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('API response success:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      throw error;
    }
  },

  getMe: async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      throw new Error('No access token found');
    }

    try {
      const response = await api.get(
        `/v1/users/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      console.log('API response success:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      throw error;
    }
  }
};