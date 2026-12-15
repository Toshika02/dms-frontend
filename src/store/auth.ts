import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  userId: string | null;
  setSession: (token: string, userId: string) => void;
  logout: () => void;
}
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      setSession: (token, userId) => set({ token, userId }),
      logout: () => set({ token: null, userId: null }),
    }),
    { name: 'dms-auth' }
  )
);