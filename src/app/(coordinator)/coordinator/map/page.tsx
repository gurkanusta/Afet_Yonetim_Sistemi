"use client";

import dynamic from "next/dynamic";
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

export default function CoordinatorMapPage() {
  useIncidents();
  useSignalR();
  const filtered = useFilteredIncidents();
  const select = useIncidentsStore((s) => s.select);

  return (
    <div className="flex flex-1 flex-col gap-3 p-4">
      <header>
        <h1 className="text-xl font-bold text-gray-900">Tam Ekran Harita</h1>
        <p className="text-sm text-gray-600">
          Filtreleri kullanarak ilgilendiğiniz pin'lere odaklanın.
        </p>
      </header>
      <MapFilters />
      <div className="flex flex-1 gap-3">
        <div className="relative flex-1 overflow-hidden rounded-xl border border-gray-200 shadow-sm">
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
