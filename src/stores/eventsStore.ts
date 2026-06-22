import { create } from "zustand";
import type { IFilmNightEvent } from "../types";
import { api } from "../services/firebase_api";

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
}

export const useEventsStore = create<EventsState>((set, get) => ({
  events: [],
  loading: false,
  selectedEvent: null,

  setSelectedEvent: (event) => set({ selectedEvent: event }),

  fetchEvents: async () => {
    set({ loading: true });
    try {
      const events = await api.listWithIds<IFilmNightEvent>("events");
      const sorted = events.sort((a, b) => b.createdAt - a.createdAt);
      set({ events: sorted });
    } finally {
      set({ loading: false });
    }
  },

  fetchEventById: async (id: string) => {
    set({ loading: true });
    try {
      const event = await api.get<IFilmNightEvent>(`events/${id}`);
      set({ selectedEvent: event ? { ...event, id } : null });
    } finally {
      set({ loading: false });
    }
  },

  createEvent: async (eventData) => {
    const payload = {
      ...eventData,
      participants: eventData.participants ?? [],
      createdAt: Date.now(),
    };
    const id = await api.push("events", payload);
    await get().fetchEvents();
    return id;
  },

  updateEvent: async (id, changes) => {
    await api.update(`events/${id}`, {
      ...changes,
      updatedAt: Date.now(),
    });
    await get().fetchEvents();
  },

  deleteEvent: async (id) => {
    await api.remove(`events/${id}`);
    await get().fetchEvents();
  },
}));
