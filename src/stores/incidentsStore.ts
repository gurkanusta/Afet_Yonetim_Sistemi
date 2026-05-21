import { useMemo } from "react";
import { create } from "zustand";
import type { Incident, IncidentFilter } from "@/types/incident";

interface IncidentsStore {
  items: Incident[];
  loading: boolean;
  filter: IncidentFilter;
  selectedId: string | null;
  setItems: (items: Incident[]) => void;
  upsert: (incident: Incident) => void;
  setLoading: (v: boolean) => void;
  setFilter: (f: IncidentFilter) => void;
  select: (id: string | null) => void;
}

export const useIncidentsStore = create<IncidentsStore>((set) => ({
  items: [],
  loading: false,
  filter: {},
  selectedId: null,
  setItems: (items) => set({ items }),
  upsert: (incident) =>
    set((s) => {
      const i = s.items.findIndex((x) => x.id === incident.id);
      if (i === -1) return { items: [incident, ...s.items] };
      const next = [...s.items];
      next[i] = incident;
      return { items: next };
    }),
  setLoading: (v) => set({ loading: v }),
  setFilter: (filter) => set({ filter }),
  select: (selectedId) => set({ selectedId }),
}));

// items ve filter ayrı seçilip useMemo ile derive edilir. Selector içinde
// yeni dizi üretmek React 18 + zustand'da "getSnapshot should be cached"
// uyarısına yol açtığı için bu hook ile sarmalandı.
export function useFilteredIncidents(): Incident[] {
  const items = useIncidentsStore((s) => s.items);
  const filter = useIncidentsStore((s) => s.filter);
  return useMemo(() => {
    return items.filter((i) => {
      if (filter.type && i.type !== filter.type) return false;
      if (filter.category && i.category !== filter.category) return false;
      if (filter.urgency && i.urgency !== filter.urgency) return false;
      if (filter.status && i.status !== filter.status) return false;
      if (filter.search) {
        const q = filter.search.toLowerCase();
        if (
          !i.description.toLowerCase().includes(q) &&
          !i.reporter.name.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [items, filter]);
}
