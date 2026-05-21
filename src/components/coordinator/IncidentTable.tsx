"use client";

import { useEffect, useState } from "react";
import { useFilteredIncidents, useIncidentsStore } from "@/stores/incidentsStore";
import { Input } from "@/components/common/Input";
import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { MapFilters } from "@/components/map/MapFilters";
import { useDebounce } from "@/hooks/useDebounce";
import {
  NEED_CATEGORY_LABELS,
  OFFER_CATEGORY_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
} from "@/utils/constants";
import { formatDateTime } from "@/utils/formatDate";
import type { Incident } from "@/types/incident";

function categoryLabel(inc: Incident): string {
  if (inc.type === "ihtiyac") {
    return (
      NEED_CATEGORY_LABELS[inc.category as keyof typeof NEED_CATEGORY_LABELS] ??
      inc.category
    );
  }
  return (
    OFFER_CATEGORY_LABELS[inc.category as keyof typeof OFFER_CATEGORY_LABELS] ??
    inc.category
  );
}

const PAGE_SIZES = [50, 100, 200];

export function IncidentTable() {
  const filter = useIncidentsStore((s) => s.filter);
  const setFilter = useIncidentsStore((s) => s.setFilter);
  const select = useIncidentsStore((s) => s.select);
  const filtered = useFilteredIncidents();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [searchInput, setSearchInput] = useState(filter.search ?? "");
  const debounced = useDebounce(searchInput, 300);

  // Arama filtresi store'a debounced olarak basılır — store sadece final değerle filtreler.
  useEffect(() => {
    setFilter({ ...filter, search: debounced || undefined });
    setPage(1);
    // filter referansını bağımlılığa eklemek sonsuz döngü yaratır (setFilter onu değiştirir).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const view = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
        <Input
          label="Ara"
          placeholder="Açıklama veya ihbar sahibi adı"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          aria-label="Sayfa başına kayıt"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
          className="h-11 rounded-lg border border-gray-300 bg-white px-3 text-sm"
        >
          {PAGE_SIZES.map((s) => (
            <option key={s} value={s}>
              {s} / sayfa
            </option>
          ))}
        </select>
      </div>

      <MapFilters />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Zaman</th>
                <th className="px-4 py-3">Tip</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Aciliyet</th>
                <th className="px-4 py-3">Açıklama</th>
                <th className="px-4 py-3">İhbar Sahibi</th>
                <th className="px-4 py-3">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {view.map((inc) => (
                <tr
                  key={inc.id}
                  onClick={() => select(inc.id)}
                  className="cursor-pointer transition-colors hover:bg-brand-50/40"
                >
                  <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                    {formatDateTime(inc.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={inc.type === "ihtiyac" ? "red" : "green"}>
                      {inc.type === "ihtiyac" ? "İhtiyaç" : "Yardım"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-900">{categoryLabel(inc)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        inc.urgency === "yuksek"
                          ? "red"
                          : inc.urgency === "orta"
                            ? "yellow"
                            : "green"
                      }
                    >
                      {URGENCY_LABELS[inc.urgency]}
                    </Badge>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-gray-700">
                    {inc.description}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {inc.reporter.name}
                    <span className="ml-1 text-xs text-gray-500">
                      ({inc.reporter.trustScore})
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={inc.status === "dogrulandi" ? "blue" : "gray"}>
                      {STATUS_LABELS[inc.status]}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <EmptyState title="Kriterlere uyan ihbar yok" />
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>
          Toplam {filtered.length} kayıt • Sayfa {page} / {totalPages}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 disabled:opacity-50"
          >
            Önceki
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 disabled:opacity-50"
          >
            Sonraki
          </button>
        </div>
      </div>
    </div>
  );
}
