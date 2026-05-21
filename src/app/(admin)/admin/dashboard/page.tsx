"use client";

import { StatsGrid } from "@/components/coordinator/StatsGrid";
import { WarRoomView } from "@/components/admin/WarRoomView";
import { ActiveCoordinatorsSidebar } from "@/components/admin/ActiveCoordinatorsSidebar";
import { MapFilters } from "@/components/map/MapFilters";
import { useIncidents } from "@/hooks/useIncidents";
import { useSignalR } from "@/hooks/useSignalR";

export default function AdminDashboardPage() {
  useIncidents();
  useSignalR();

  return (
    <div className="flex flex-1 flex-col gap-5 p-6 sm:p-8 animate-fade-in-up">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-brand-900 bg-clip-text text-transparent sm:text-3xl">
          Kontrol Odası — War Room
        </h1>
        <p className="text-sm font-semibold text-slate-500 mt-1">
          Kritik afet bölgelerini eş zamanlı izleyin, canlı koordinatör hareketlerini ve ihbar yoğunluklarını yönetin.
        </p>
      </header>

      <StatsGrid />

      <div className="glass-panel rounded-2xl p-4 shadow-glass border border-slate-100/60">
        <MapFilters />
      </div>

      <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-[1fr_320px] min-h-[55vh]">
        <div className="h-full">
          <WarRoomView />
        </div>
        <div className="h-full">
          <ActiveCoordinatorsSidebar />
        </div>
      </div>
    </div>
  );
}
