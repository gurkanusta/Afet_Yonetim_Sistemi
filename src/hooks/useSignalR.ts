"use client";

import { useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";
import { useIncidentsStore } from "@/stores/incidentsStore";
import { useAuthStore } from "@/stores/authStore";
import type { Incident } from "@/types/incident";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:5204/api/hubs/reports";

export function useSignalR(enabled = true) {
  const upsert = useIncidentsStore((s) => s.upsert);
  const token = useAuthStore((s) => s.token);
  const connectionRef = useRef<signalR.HubConnection | null>(null);

  useEffect(() => {
    if (!enabled) return;
    // Mock modunda SignalR bağlantısını devre dışı bırak
    return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${SOCKET_URL}?access_token=${token}`)
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection.on("ReportCreated", (data: BackendReportEvent) => {
      const incident = mapReportToIncident(data);
      upsert(incident);
    });

    connection.on("ReportVerified", (data: BackendVerifyEvent) => {
      useIncidentsStore.setState((s) => ({
        items: s.items.map((i) =>
          i.id === data.reportId ? { ...i, status: "dogrulandi" as const } : i
        ),
      }));
    });

    connection.on("ReportClosed", (data: BackendCloseEvent) => {
      useIncidentsStore.setState((s) => ({
        items: s.items.map((i) =>
          i.id === data.reportId ? { ...i, status: "kapali" as const } : i
        ),
      }));
    });

    connection.on("ReportMarkedFake", (data: { reportId: string }) => {
      useIncidentsStore.setState((s) => ({
        items: s.items.filter((i) => i.id !== data.reportId),
      }));
    });

    connection.on("OfferCreated", (data: BackendOfferEvent) => {
      const incident = mapOfferToIncident(data);
      upsert(incident);
    });

    connection
      .start()
      .then(() => console.log("[SignalR] Bağlandı"))
      .catch((err) => console.warn("[SignalR] Bağlantı hatası:", err));

    connectionRef.current = connection;

    return () => {
      connection.stop();
    };
  }, [enabled, token, upsert]);
}

// Backend SignalR event shapes
interface BackendReportEvent {
  reportId: string;
  latitude: number;
  longitude: number;
  category: string;
  urgency: string;
}
interface BackendVerifyEvent { reportId: string; latitude: number; longitude: number; }
interface BackendCloseEvent { reportId: string; latitude: number; longitude: number; }
interface BackendOfferEvent { offerId: string; latitude: number; longitude: number; }

const CATEGORY_MAP: Record<string, Incident["category"]> = {
  Water: "su", Food: "gida", Medical: "tibbi", Shelter: "barinma", Other: "diger",
};
const URGENCY_MAP: Record<string, Incident["urgency"]> = {
  Low: "dusuk", Medium: "orta", High: "yuksek",
};

function mapReportToIncident(data: BackendReportEvent): Incident {
  return {
    id: data.reportId,
    type: "ihtiyac",
    category: CATEGORY_MAP[data.category] ?? "diger" as Incident["category"],
    urgency: URGENCY_MAP[data.urgency] ?? "orta" as Incident["urgency"],
    description: "Gerçek zamanlı ihbar",
    location: { lat: data.latitude, lng: data.longitude },
    status: "acik",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    reporter: { id: "live", name: "Canlı İhbar", trustScore: 60 },
    source: "birincil",
  };
}

function mapOfferToIncident(data: BackendOfferEvent): Incident {
  return {
    id: data.offerId,
    type: "yardim",
    category: "diger",
    urgency: "dusuk",
    description: "Gerçek zamanlı yardım",
    location: { lat: data.latitude, lng: data.longitude },
    status: "acik",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    reporter: { id: "live", name: "Yardım Sunan", trustScore: 60 },
    source: "birincil",
    helpersCount: 1,
  };
}
