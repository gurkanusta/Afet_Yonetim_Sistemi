"use client";

import dynamic from "next/dynamic";
import { StatsGrid } from "@/components/coordinator/StatsGrid";
import { MapFilters } from "@/components/map/MapFilters";
import { IncidentDetailPanel } from "@/components/coordinator/IncidentDetailPanel";
import { Spinner } from "@/components/common/Spinner";
import { useIncidents } from "@/hooks/useIncidents";
import { useSignalR } from "@/hooks/useSignalR";
import { useFilteredIncidents, useIncidentsStore } from "@/stores/incidentsStore";
import type { GeoPoint } from "@/types/incident";

const MapView = dynamic(() => import("@/components/map/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-gray-100">
      <Spinner size="lg" />
    </div>
  ),
});

const DEFAULT_CENTER: GeoPoint = {
  lat: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT ?? 36.2),
  lng: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG ?? 36.16),
};

export default function CoordinatorDashboardPage() {
  useIncidents();
  useSignalR();
  const filtered = useFilteredIncidents();
  const select = useIncidentsStore((s) => s.select);

  return (
    <div className="flex flex-1 flex-col gap-5 p-6 sm:p-8 animate-fade-in-up">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-brand-900 bg-clip-text text-transparent sm:text-3xl">
          Saha Koordinasyon Merkezi
        </h1>
        <p className="text-sm font-semibold text-slate-500 mt-1">
          Sahadaki tüm ihbar ve yardım aktivitelerini canlı olarak izleyin, doğrulayın ve yönlendirin.
        </p>
      </header>

      <StatsGrid />

      <div className="glass-panel rounded-2xl p-4 shadow-glass border border-slate-100/60">
        <MapFilters />
      </div>

      <div className="flex flex-1 gap-4 min-h-[50vh]">
        <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-glass map-glow-border">
          <MapView
            incidents={filtered}
            center={DEFAULT_CENTER}
            zoom={9}
            onSelect={(inc) => select(inc.id)}
          />
        </div>
        <IncidentDetailPanel />
      </div>
    </div>
  );
}
