import { create } from "zustand";
import type { IUser } from "../types";

interface AuthState {
  user: IUser | null;
  token: string | null;
  loading: boolean;
  setUser: (user: IUser | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: true,

  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setLoading: (loading) => set({ loading }),

  logout: () => set({ user: null, token: null, loading: false }),
}));
