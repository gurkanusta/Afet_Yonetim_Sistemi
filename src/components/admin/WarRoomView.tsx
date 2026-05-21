"use client";

import dynamic from "next/dynamic";
import { Spinner } from "@/components/common/Spinner";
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

// Çoklu şehir görünümü — Türkiye'nin 3 farklı bölgesi yan yana.
const REGIONS: { name: string; center: GeoPoint; zoom: number }[] = [
  { name: "Hatay", center: { lat: 36.2, lng: 36.16 }, zoom: 10 },
  { name: "K.Maraş", center: { lat: 37.58, lng: 36.93 }, zoom: 10 },
  { name: "Gaziantep", center: { lat: 37.06, lng: 37.38 }, zoom: 10 },
];

export function WarRoomView() {
  const filtered = useFilteredIncidents();
  const select = useIncidentsStore((s) => s.select);

  return (
    <div className="grid h-full grid-cols-1 gap-3 lg:grid-cols-3">
      {REGIONS.map((r) => (
        <div
          key={r.name}
          className="relative h-72 overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-glass map-glow-border lg:h-full"
        >
          <div className="absolute left-3 top-3 z-[1000] rounded-xl bg-white/90 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-slate-800 shadow-md border border-slate-150/80">
            📍 {r.name} Canlı Yayın
          </div>
          <MapView
            incidents={filtered}
            center={r.center}
            zoom={r.zoom}
            onSelect={(inc) => select(inc.id)}
          />
        </div>
      ))}
    </div>
  );
}
