import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

import { moodIcons } from "@/data/moods";
export type MoodEntry = {
  id: string;
  date: string;
  mood: string;
  text: string;
  highlighted?: boolean;
};

export type MoodFilters = {
  q?: string;
  from?: string;
  to?: string;
  mood?: string;
};

export type MoodStats = {
  mostCommon?: string;
  streak: number;
  highlights: number;
};

type State = {
  moods: MoodEntry[];
  filters: MoodFilters;
  stats: MoodStats;
  filtered: MoodEntry[];
  isLoading: boolean;
  error?: string;
  fetchMoods: () => Promise<void>;
  addMood: (entry: Omit<MoodEntry, "id">) => void;
  toggleHighlight: (id: string) => void;
  setFilters: (filters: Partial<MoodFilters>) => void;
  clearFilters: () => void;
};

const STORAGE_KEY = "wellness-journal:moods";
const API_URL = "https://687319aac75558e273535336.mockapi.io/api/moods";
const DAY = 1000 * 60 * 60 * 24;

const normalize = (entries: MoodEntry[]): MoodEntry[] =>
  [...entries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

const filterEntries = (
  entries: MoodEntry[],
  filters: MoodFilters
): MoodEntry[] => {
  const q = filters.q?.trim().toLowerCase();
  return entries.filter((entry) => {
    if (
      q &&
      !(
        entry.text.toLowerCase().includes(q) ||
        entry.date.toLowerCase().includes(q)
      )
    ) {
      return false;
    }
    if (filters.mood && entry.mood !== filters.mood) {
      return false;
    }
    if (filters.from && new Date(entry.date) < new Date(filters.from)) {
      return false;
    }
    if (filters.to && new Date(entry.date) > new Date(filters.to)) {
      return false;
    }
    return true;
  });
};

const computeStreak = (entries: MoodEntry[]): number => {
  if (!entries.length) return 0;
  const days = Array.from(
    new Set(
      entries.map((entry) => Math.floor(new Date(entry.date).getTime() / DAY))
    )
  ).sort((a, b) => b - a);
  if (!days.length) return 0;
  let streak = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i] === days[i - 1] - 1) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
};

const computeStats = (entries: MoodEntry[]): MoodStats => {
  if (!entries.length) {
    return { highlights: 0, streak: 0 };
  }
  const now = Date.now();
  const weekStart = now - 6 * DAY;
  const weekEntries = entries.filter(
    (entry) => new Date(entry.date).getTime() >= weekStart
  );
  const counts: Record<string, number> = {};
  weekEntries.forEach((entry) => {
    counts[entry.mood] = (counts[entry.mood] ?? 0) + 1;
  });
  const mostCommon = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const highlights = entries.filter((entry) => entry.highlighted).length;
  const streak = computeStreak(entries);
  return { mostCommon, highlights, streak };
};

const persist = async (entries: MoodEntry[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.warn("persist mood entries failed", error);
  }
};

export const useMoodsStore = create<State>((set, get) => ({
  moods: [],
  filters: {},
  stats: { highlights: 0, streak: 0 },
  filtered: [],
  isLoading: false,
  fetchMoods: async () => {
    set({ isLoading: true, error: undefined });
    try {
      const response = await fetch(API_URL);
      const payload = (await response.json()) as any[];
      const remote = normalize(
        payload.map((item) => ({
          id: String(item.id ?? item._id ?? Date.now()),
          date: item.date
            ? new Date(item.date).toISOString()
            : new Date().toISOString(),
          mood: moodIcons.includes(item.mood) ? item.mood : "😐",
          text: item.text ?? item.journal ?? item.description ?? "",
          highlighted: Boolean(
            item.highlighted ?? item.isHighlighted ?? item.starred
          ),
        }))
      );

      const storedRaw = await AsyncStorage.getItem(STORAGE_KEY);
      let merged = remote;
      if (storedRaw) {
        const stored = normalize(JSON.parse(storedRaw) as MoodEntry[]);
        const map = new Map(stored.map((entry) => [entry.id, entry] as const));
        merged = remote.map((entry) => map.get(entry.id) ?? entry);
        stored.forEach((entry) => {
          if (!merged.some((item) => item.id === entry.id)) {
            merged.push(entry);
          }
        });
        merged = normalize(merged);
      }

      const stats = computeStats(merged);
      const filtered = filterEntries(merged, get().filters ?? {});
      set({ moods: merged, stats, filtered, isLoading: false });
      await persist(merged);
    } catch (error) {
      console.warn("fetchMoods failed, using cache", error);
      const cached = await AsyncStorage.getItem(STORAGE_KEY);
      if (cached) {
        const entries = normalize(JSON.parse(cached) as MoodEntry[]);
        const stats = computeStats(entries);
        const filtered = filterEntries(entries, get().filters ?? {});
        set({
          moods: entries,
          stats,
          filtered,
          isLoading: false,
          error: String(error),
        });
      } else {
        set({ isLoading: false, error: String(error) });
      }
    }
  },
  addMood: (entry) => {
    const newEntry: MoodEntry = { ...entry, id: Date.now().toString() };
    const next = normalize([newEntry, ...get().moods]);
    const stats = computeStats(next);
    const filtered = filterEntries(next, get().filters ?? {});
    set({ moods: next, stats, filtered });
    void persist(next);
  },
  toggleHighlight: (id) => {
    const next = normalize(
      get().moods.map((entry) =>
        entry.id === id ? { ...entry, highlighted: !entry.highlighted } : entry
      )
    );
    const stats = computeStats(next);
    const filtered = filterEntries(next, get().filters ?? {});
    set({ moods: next, stats, filtered });
    void persist(next);
  },
  setFilters: (partial) => {
    set((state) => {
      const filters = { ...state.filters, ...partial };
      return {
        filters,
        filtered: filterEntries(state.moods, filters),
      };
    });
  },
  clearFilters: () => {
    set((state) => ({ filters: {}, filtered: state.moods }));
  },
}));
