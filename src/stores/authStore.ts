import { create } from "zustand";
import type { IUser } from "../types";
import { api } from "../services/api";

interface AuthResponse {
  token: string;
  user: IUser;
}

interface AuthState {
  user: IUser | null;
  token: string | null;
  loading: boolean;
  setUser: (user: IUser | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  bootstrap: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("token"),
  loading: true,

  setUser: (user) => set({ user }),

  login: async (email, password) => {
    const { token, user } = await api.post<AuthResponse>("/auth/login", { email, password });
    localStorage.setItem("token", token);
    set({ token, user, loading: false });
  },

  register: async (name, username, email, password) => {
    const { token, user } = await api.post<AuthResponse>("/auth/register", { name, username, email, password });
    localStorage.setItem("token", token);
    set({ token, user, loading: false });
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null, loading: false });
  },

  bootstrap: async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      set({ user: null, token: null, loading: false });
      return;
    }

    try {
      const user = await api.get<IUser>("/users/me");
      set({ user, token, loading: false });
    } catch {
      localStorage.removeItem("token");
      set({ user: null, token: null, loading: false });
    }
  },
}));
