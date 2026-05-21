"use client";

import { IncidentTable } from "@/components/coordinator/IncidentTable";
import { IncidentDetailPanel } from "@/components/coordinator/IncidentDetailPanel";
import { useIncidents } from "@/hooks/useIncidents";

export default function IncidentsPage() {
  useIncidents();
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <header>
        <h1 className="text-xl font-bold text-gray-900">İhbarlar Yönetimi</h1>
        <p className="text-sm text-gray-600">
          Tüm ihbarları arayın, filtreleyin ve gerekli aksiyonu alın.
        </p>
      </header>
      <div className="flex flex-1 gap-3">
        <div className="min-w-0 flex-1">
          <IncidentTable />
        </div>
        <IncidentDetailPanel />
      </div>
    </div>
  );
}
