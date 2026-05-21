"use client";

import dynamic from "next/dynamic";
import { MdAddAlert, MdVolunteerActivism } from "react-icons/md";
import { Button } from "@/components/common/Button";
import { Spinner } from "@/components/common/Spinner";
import { MapFilters } from "@/components/map/MapFilters";
import { useIncidents } from "@/hooks/useIncidents";
import { useSignalR } from "@/hooks/useSignalR";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useFilteredIncidents, useIncidentsStore } from "@/stores/incidentsStore";
import { useUiStore } from "@/stores/uiStore";
import type { GeoPoint } from "@/types/incident";

// Leaflet harita yalnızca client tarafında çalışır — SSR-safe dinamik import.
const MapView = dynamic(() => import("@/components/map/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-gray-100">
      <Spinner size="lg" label="Harita yükleniyor" />
    </div>
  ),
});

const DEFAULT_CENTER: GeoPoint = {
  lat: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT ?? 39.0),
  lng: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG ?? 35.0),
};
const DEFAULT_ZOOM = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_ZOOM ?? 6);

export default function CitizenDashboardPage() {
  useIncidents();
  useSignalR();
  const filtered = useFilteredIncidents();
  const loading = useIncidentsStore((s) => s.loading);
  const { coords } = useGeolocation(DEFAULT_CENTER);
  const openModal = useUiStore((s) => s.openModal);
  const openIncidentDetail = useUiStore((s) => s.openIncidentDetail);

  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 max-w-7xl mx-auto animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-brand-900 bg-clip-text text-transparent sm:text-3xl">
            Etrafınızda Neler Oluyor?
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Aciliyet ve kategoriye göre filtreleyin, haritadaki pinlere tıklayarak detayları inceleyin.
          </p>
        </div>
        <div className="flex gap-2.5 sm:hidden">
          <Button
            size="md"
            variant="danger"
            leftIcon={<MdAddAlert />}
            fullWidth
            onClick={() => openModal("need")}
            className="shadow-md shadow-red-500/10"
          >
            İhtiyacım Var
          </Button>
          <Button
            size="md"
            variant="primary"
            className="!from-emerald-600 !to-emerald-700 hover:!from-emerald-700 hover:!to-emerald-800 shadow-md shadow-emerald-500/10"
            leftIcon={<MdVolunteerActivism />}
            fullWidth
            onClick={() => openModal("offer")}
          >
            Yardım Sun
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 shadow-glass border border-slate-100">
        <MapFilters />
      </div>

      <div className="relative h-[60vh] sm:h-[65vh] overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-glass map-glow-border">
        {loading && (
          <div className="absolute right-4 top-4 z-[1000] rounded-full bg-white/95 backdrop-blur-sm px-4 py-1.5 shadow-md border border-slate-100 flex items-center gap-2">
            <Spinner size="sm" label="Harita Güncelleniyor" />
          </div>
        )}
        <MapView
          incidents={filtered}
          center={coords ?? DEFAULT_CENTER}
          zoom={coords ? 12 : DEFAULT_ZOOM}
          showUserLocation={coords}
          onSelect={openIncidentDetail}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:grid-cols-4 glass-panel rounded-xl p-3 border border-slate-100/60 shadow-glass-sm max-w-2xl">
        <Legend color="#DC2626" label="Yüksek aciliyet" />
        <Legend color="#D97706" label="Orta aciliyet" />
        <Legend color="#059669" label="Yardım sunumu" />
        <Legend color="#4B5563" label="Kapalı" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="inline-block h-3 w-3 rounded-full"
        style={{ backgroundColor: color }}
      />
      {label}
    </div>
  );
}
