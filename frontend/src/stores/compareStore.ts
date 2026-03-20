import { create } from "zustand";

const MAX = 4;

type CompareState = {
  ids: string[];
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
};

export const useCompareStore = create<CompareState>((set, get) => ({
  ids: [],
  has: (id) => get().ids.includes(id),
  toggle: (id) => {
    const cur = get().ids;
    if (cur.includes(id)) {
      set({ ids: cur.filter((x) => x !== id) });
      return;
    }
    if (cur.length >= MAX) return;
    set({ ids: [...cur, id] });
  },
  remove: (id) => set({ ids: get().ids.filter((x) => x !== id) }),
  clear: () => set({ ids: [] }),
}));
