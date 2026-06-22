import { create } from "zustand";
import type { IEventFilters } from "../types";

interface FiltersState {
  filters: IEventFilters;
  setSearch: (value: string) => void;
  setGenre: (value: string) => void;
  setDateFrom: (value: string) => void;
  setDateTo: (value: string) => void;
  setOnlyAvailable: (value: boolean) => void;
  resetFilters: () => void;
}

const initialFilters: IEventFilters = {
  search: "",
  genre: "",
  dateFrom: "",
  dateTo: "",
  onlyAvailable: false,
};

export const useFiltersStore = create<FiltersState>((set) => ({
  filters: initialFilters,

  setSearch: (value) =>
    set((state) => ({
      filters: { ...state.filters, search: value },
    })),

  setGenre: (value) =>
    set((state) => ({
      filters: { ...state.filters, genre: value },
    })),

  setDateFrom: (value) =>
    set((state) => ({
      filters: { ...state.filters, dateFrom: value },
    })),

  setDateTo: (value) =>
    set((state) => ({
      filters: { ...state.filters, dateTo: value },
    })),

  setOnlyAvailable: (value) =>
    set((state) => ({
      filters: { ...state.filters, onlyAvailable: value },
    })),

  resetFilters: () => set({ filters: initialFilters }),
}));
