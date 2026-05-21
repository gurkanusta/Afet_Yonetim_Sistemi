"use client";

import { useIncidentsStore } from "@/stores/incidentsStore";
import { Select } from "@/components/common/Select";
import {
  NEED_CATEGORY_LABELS,
  OFFER_CATEGORY_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
} from "@/utils/constants";

export function MapFilters() {
  const filter = useIncidentsStore((s) => s.filter);
  const setFilter = useIncidentsStore((s) => s.setFilter);

  // Tüm kategori etiketlerini birleştirip dropdown için tek liste oluştur.
  const allCategories = [
    ...Object.entries(NEED_CATEGORY_LABELS),
    ...Object.entries(OFFER_CATEGORY_LABELS),
  ].map(([value, label]) => ({ value, label }));

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Select
        aria-label="Tip filtresi"
        value={filter.type ?? ""}
        onChange={(e) =>
          setFilter({
            ...filter,
            type: (e.target.value || undefined) as typeof filter.type,
          })
        }
        options={[
          { value: "", label: "Tüm Tipler" },
          { value: "ihtiyac", label: "İhtiyaç" },
          { value: "yardim", label: "Yardım" },
        ]}
      />
      <Select
        aria-label="Aciliyet filtresi"
        value={filter.urgency ?? ""}
        onChange={(e) =>
          setFilter({
            ...filter,
            urgency: (e.target.value || undefined) as typeof filter.urgency,
          })
        }
        options={[
          { value: "", label: "Tüm Aciliyetler" },
          ...Object.entries(URGENCY_LABELS).map(([v, l]) => ({ value: v, label: l })),
        ]}
      />
      <Select
        aria-label="Kategori filtresi"
        value={filter.category ?? ""}
        onChange={(e) =>
          setFilter({ ...filter, category: e.target.value || undefined })
        }
        options={[{ value: "", label: "Tüm Kategoriler" }, ...allCategories]}
      />
      <Select
        aria-label="Durum filtresi"
        value={filter.status ?? ""}
        onChange={(e) =>
          setFilter({
            ...filter,
            status: (e.target.value || undefined) as typeof filter.status,
          })
        }
        options={[
          { value: "", label: "Tüm Durumlar" },
          ...Object.entries(STATUS_LABELS).map(([v, l]) => ({ value: v, label: l })),
        ]}
      />
    </div>
  );
}
