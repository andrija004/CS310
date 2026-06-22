import { create } from "zustand";
import type { IFilmNightEvent } from "../types";
import { api } from "../services/api";

interface EventsState {
  events: IFilmNightEvent[];
  loading: boolean;
  selectedEvent: IFilmNightEvent | null;
  setSelectedEvent: (event: IFilmNightEvent | null) => void;
  fetchEvents: () => Promise<void>;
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

  setSelectedEvent: (event) => set({ selectedEvent: event }),

  fetchEvents: async () => {
    set({ loading: true });
    try {
      const events = await api.get<IFilmNightEvent[]>("/events");
      set({ events });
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
