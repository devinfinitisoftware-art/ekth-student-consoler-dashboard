// utils/axiosInstance.ts (User App Project)
import axios, { AxiosInstance, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { UserTokenManager } from './tokenManager';
import { BASE_URL } from './apiService';

// Track if we're currently refreshing to prevent multiple simultaneous refresh calls
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  console.log('🔄 Processing queue:', { queueLength: failedQueue.length, hasError: !!error });
  
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  
  failedQueue = [];
};

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

console.log('✅ Axios instance created with BASE_URL:', BASE_URL);

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = UserTokenManager.getToken();
    console.log('📤 Request interceptor:', { 
      url: config.url, 
      method: config.method,
      hasToken: !!token,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'none'
    });
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    console.log('✅ Response success:', { 
      url: response.config.url, 
      status: response.status 
    });
    return response;
  },
  async (error: AxiosError) => {
    console.log('🚨 Response error interceptor triggered:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message
    });

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // If no config, reject immediately
    if (!originalRequest) {
      console.error('❌ No original request config found');
      return Promise.reject(error);
    }

    // If error is not 401, reject immediately
    if (error.response?.status !== 401) {
      console.log('⚠️ Non-401 error, not attempting refresh:', error.response?.status);
      return Promise.reject(error);
    }

    console.log('🔐 401 Unauthorized detected, will attempt token refresh');

    // If this is the refresh endpoint itself failing, don't retry
    if (originalRequest.url?.includes('/auth/refresh')) {
      console.error('💥 Refresh endpoint failed! Refresh token is invalid or expired');
      UserTokenManager.removeToken();
      console.log('🚪 Redirecting to login...');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // If already retried, don't retry again
    if (originalRequest._retry) {
      console.error('💥 Request already retried once, giving up');
      UserTokenManager.removeToken();
      console.log('🚪 Redirecting to login...');
      window.location.href = '/login';
      return Promise.reject(error);
    }

    // If already refreshing, queue this request
    if (isRefreshing) {
      console.log('⏳ Token refresh already in progress, queuing request...');
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          console.log('✅ Got new token from queue, retrying request');
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        })
        .catch(err => {
          console.error('❌ Queued request failed:', err);
          return Promise.reject(err);
        });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    console.log('🔄 Starting token refresh process...');

    try {
      console.log('📡 Calling refresh endpoint:', `${BASE_URL}/v1/auth/refresh`);
      
      const response = await axios.post(
        `${BASE_URL}/v1/auth/refresh`,
        {},
        { 
          withCredentials: true,
          timeout: 10000 // 10 second timeout
        }
      );
      
      console.log('✅ Refresh response received:', { 
        status: response.status,
        hasAccessToken: !!response.data.accessToken 
      });
      
      const newAccessToken = response.data.accessToken;
      
      if (!newAccessToken) {
        throw new Error('No access token received from refresh endpoint');
      }
      
      UserTokenManager.setToken(newAccessToken);
      console.log('✅ New access token saved, preview:', `${newAccessToken.substring(0, 20)}...`);
      
      // Update the failed request with new token
      if (originalRequest.headers) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      }
      
      // Process queued requests
      processQueue(null, newAccessToken);
      
      console.log('🔄 Retrying original request with new token...');
      
      // Retry original request
      return api(originalRequest);
      
    } catch (refreshError: any) {
      console.error('💥 Token refresh failed:', {
        status: refreshError.response?.status,
        data: refreshError.response?.data,
        message: refreshError.message
      });
      
      // Process queued requests with error
      processQueue(refreshError, null);
      
      // Clear token and redirect to login
      UserTokenManager.removeToken();
      console.log('🗑️ Token removed from storage');
      
      // Add a small delay to prevent multiple redirects
      setTimeout(() => {
        if (window.location.pathname !== '/login') {
          console.log('🚪 Redirecting to login...');
          window.location.href = '/login';
        }
      }, 100);
      
      return Promise.reject(refreshError);
      
    } finally {
      isRefreshing = false;
      console.log('🏁 Token refresh process completed, isRefreshing set to false');
    }
  }
);

// Optional: Add a method to manually trigger token refresh
export const refreshAccessToken = async (): Promise<boolean> => {
  console.log('🔄 Manual token refresh triggered');
  try {
    const response = await axios.post(
      `${BASE_URL}/v1/auth/refresh`,
      {},
      { withCredentials: true }
    );
    
    const newAccessToken = response.data.accessToken;
    
    if (newAccessToken) {
      UserTokenManager.setToken(newAccessToken);
      console.log('✅ Manual token refresh successful');
      return true;
    }
    
    console.warn('⚠️ Manual token refresh: no access token received');
    return false;
  } catch (error) {
    console.error('💥 Manual token refresh failed:', error);
    return false;
  }
};

console.log('✅ Axios interceptors configured');