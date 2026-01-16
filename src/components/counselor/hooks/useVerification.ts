// src/hooks/useVerification.ts
import { useState } from 'react';
import { api } from '../../../utils/axiosInstance';
import { showErrorToast, showSuccessToast } from '../../../utils/toastConfig';

export interface VerificationDoc {
  kind: string;
  name: string;
  url: string;
  status: string;
  uploadedAt: string;
}

export interface Verification {
  status: 'pending' | 'approved' | 'rejected' | 'uploaded';
  docs: VerificationDoc[];
  reviewedAt?: string;
  reason?: string;
  reviewerId?: string;
}

export interface VerificationResponse {
  verification: Verification;
  profile: {
    degree: string;
    subjects: string[];
    hourlyRate: number | null;
  };
}

export interface SubmitVerificationResponse {
  ok: boolean;
  verification: Verification;
}

export const useVerification = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getMyVerification = async (): Promise<VerificationResponse | null> => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/v1/counselors/me/verification');
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch verification data';
      setError(errorMessage);
      showErrorToast(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const addVerificationDoc = async (doc: { kind: string; name: string; url: string }): Promise<Verification | null> => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.post('/v1/counselors/me/verification/docs', doc);
      showSuccessToast('Document uploaded successfully');
      return response.data.verification;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to upload document';
      setError(errorMessage);
      showErrorToast(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const removeVerificationDoc = async (url: string): Promise<Verification | null> => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.delete('/v1/counselors/me/verification/docs', { data: { url } });
      showSuccessToast('Document removed successfully');
      return response.data.verification;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to remove document';
      setError(errorMessage);
      showErrorToast(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const submitVerification = async (): Promise<SubmitVerificationResponse | null> => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.post('/v1/counselors/me/verification/submit');
      showSuccessToast('Verification submitted for review');
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to submit verification';
      
      // Handle specific error cases
      if (err.response?.data?.error === 'NEED_DOCS') {
        showErrorToast('Please upload at least one verification document before submitting.');
      } else if (err.response?.data?.error === 'NEED_PROFILE') {
        showErrorToast('Please complete your profile (degree, subjects, and hourly rate) before submitting.');
      } else {
        showErrorToast(errorMessage);
      }
      
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getMyVerification,
    addVerificationDoc,
    removeVerificationDoc,
    submitVerification,
  };
};