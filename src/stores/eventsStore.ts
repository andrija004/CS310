import { create } from "zustand";
import type { IFilmNightEvent } from "../types";
import { api } from "../services/api";

interface EventsListResponse {
  events: IFilmNightEvent[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface EventsState {
  events: IFilmNightEvent[];
  loading: boolean;
  selectedEvent: IFilmNightEvent | null;
  page: number;
  totalPages: number;
  setSelectedEvent: (event: IFilmNightEvent | null) => void;
  fetchEvents: (page?: number) => Promise<void>;
  fetchAllEvents: () => Promise<void>;
  fetchEventById: (id: string) => Promise<void>;
  createEvent: (event: Omit<IFilmNightEvent, "id" | "createdAt">) => Promise<string>;
  updateEvent: (id: string, changes: Partial<IFilmNightEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  joinEvent: (id: string) => Promise<void>;
  leaveEvent: (id: string) => Promise<void>;
}

export const useEventsStore = create<EventsState>((set, get) => ({
  events: [],
  loading: false,
  selectedEvent: null,
  page: 1,
  totalPages: 1,

  setSelectedEvent: (event) => set({ selectedEvent: event }),

  fetchEvents: async (page = get().page) => {
    set({ loading: true });
    try {
      const result = await api.get<EventsListResponse>(`/events?page=${page}&limit=12`);
      set({ events: result.events, page: result.page, totalPages: result.totalPages });
    } finally {
      set({ loading: false });
    }
  },

  fetchAllEvents: async () => {
    set({ loading: true });
    try {
      const result = await api.get<EventsListResponse>("/events?limit=1000");
      set({ events: result.events });
    } finally {
      set({ loading: false });
    }
  },

  fetchEventById: async (id) => {
    set({ loading: true });
    try {
      const event = await api.get<IFilmNightEvent>(`/events/${id}`);
      set({ selectedEvent: event });
    } finally {
      set({ loading: false });
    }
  },

  createEvent: async (eventData) => {
    const { hostId, ...payload } = eventData;
    void hostId; // server derives the host from the auth token
    const event = await api.post<IFilmNightEvent>("/events", payload);
    await get().fetchEvents();
    return event.id;
  },

  updateEvent: async (id, changes) => {
    await api.put(`/events/${id}`, changes);
    await get().fetchEvents();
  },

  deleteEvent: async (id) => {
    await api.delete(`/events/${id}`);
    await get().fetchEvents();
  },

  joinEvent: async (id) => {
    const event = await api.post<IFilmNightEvent>(`/events/${id}/join`);
    set({ selectedEvent: event });
  },

  leaveEvent: async (id) => {
    const event = await api.post<IFilmNightEvent>(`/events/${id}/leave`);
    set({ selectedEvent: event });
  },
}));
