import { create } from "zustand";
import type { DateRangeKey } from "../types";

interface AppState {
  selectedArtistId: string | null;
  dateRangeKey: DateRangeKey;
  customRange: { start: string; end: string } | null;
  search: string;
  setSelectedArtistId: (id: string) => void;
  setDateRangeKey: (key: DateRangeKey) => void;
  setCustomRange: (start: string, end: string) => void;
  setSearch: (search: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedArtistId: null,
  dateRangeKey: "30d",
  customRange: null,
  search: "",
  setSelectedArtistId: (id) => set({ selectedArtistId: id }),
  setDateRangeKey: (key) => set({ dateRangeKey: key }),
  setCustomRange: (start, end) => set({ customRange: { start, end } }),
  setSearch: (search) => set({ search }),
}));
