// utils/tokenManager.ts (User App Project)
export interface User {
    _id: string;
    email: string;
    role: string;
    fullName?: string;
    status?: string;
    verifiedAt?: string;
  }
  
  export const UserTokenManager = {
    setToken: (token: string): void => localStorage.setItem('accessToken', token),
    getToken: (): string | null => localStorage.getItem('accessToken'),
    removeToken: (): void => localStorage.removeItem('accessToken'),
    setUserData: (user: User): void => {
      localStorage.setItem('userRole', user.role);
      localStorage.setItem('user', JSON.stringify(user));
    },
    getUserData: (): User | null => {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    },
    getUserRole: (): string | null => localStorage.getItem('userRole'),
    clearAll: (): void => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userRole');
      localStorage.removeItem('user');
    }
  };