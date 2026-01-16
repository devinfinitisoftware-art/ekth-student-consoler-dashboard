// src/hooks/useAcademic.ts
import { useState, useEffect } from 'react';
import { studentApi } from './useStudentApi';

interface AcademicData {
  gradeLevel?: string;
  gpa?: number; 
  apIbCourses?: string[];
  colleges?: string[];
  currentHighSchool?: string;
  satActScores?: string;
  extracurricularActivities?: string[];
  intendedMajor?: string;
}

interface UseAcademicResult {
  updateAcademic: (data: AcademicData) => Promise<void>;
  fetchAcademicData: () => Promise<void>;
  academicData: AcademicData | null;
  loading: boolean;
  error: string | null;
}

export const useAcademic = (): UseAcademicResult => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [academicData, setAcademicData] = useState<AcademicData | null>(null);

  const fetchAcademicData = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const userData = await studentApi.getMe();
      console.log('Fetched user data:', userData);
      
      if (userData.academic) {
        setAcademicData({
          gradeLevel: userData.academic.gradeLevel || '',
          gpa: userData.academic.gpa || 0,
          apIbCourses: userData.academic.apIbCourses || [],
          satActScores: userData.academic.satActScores || '',

          colleges: userData.personal?.topColleges || [],
          currentHighSchool: userData.personal?.currentHighSchool || '',
          extracurricularActivities: userData.personal?.extracurriculars || [],
          intendedMajor: userData.personal?.intendedMajor || ''
        });
      } else {
        setAcademicData({
          gradeLevel: '',
          gpa: 0,
          apIbCourses: [],
          colleges: [],
          currentHighSchool: '',
          satActScores: '',
          extracurricularActivities: [],
          intendedMajor: ''
        });
      }
      
    } catch (err: any) {
      console.error('Error fetching academic data:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch academic information';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateAcademic = async (data: AcademicData): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const academicPayload = {
        academic: {
          gradeLevel: data.gradeLevel,
          gpa: data.gpa ? Number(data.gpa) : undefined, 
          apIbCourses: data.apIbCourses,
          satActScores: data.satActScores
        },
        personal: {
          topColleges: data.colleges,
          currentHighSchool: data.currentHighSchool,
          extracurriculars: data.extracurricularActivities,
          intendedMajor: data.intendedMajor
        }
      };

      console.log('Sending payload:', academicPayload);
      const result = await studentApi.updateAcademic(academicPayload);
      console.log('API response:', result);
      
      setAcademicData(data);
      
    } catch (err: any) {
      console.error('API error:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update academic information';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAcademicData();
  }, []);

  return { 
    updateAcademic, 
    fetchAcademicData,
    academicData, 
    loading, 
    error 
  };
};