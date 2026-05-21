"use client";

import { useEffect } from "react";
import { useIncidentsStore } from "@/stores/incidentsStore";
import { jitter } from "@/utils/geoUtils";
import type { Incident } from "@/types/incident";

// Backend hazır olmadığı için 15 saniyede bir rastgele yeni pin üretir.
// Backend bağlandığında bu hook socket.io-client ile değiştirilecek.
export function useSocketMock(enabled = true) {
  const upsert = useIncidentsStore((s) => s.upsert);

  useEffect(() => {
    // Mock modunda her zaman aktiftir
    const interval = setInterval(() => {
      const loc = jitter({ lat: 36.2, lng: 36.16 }, 30);
      const pin: Incident = {
        id: "live-" + Date.now(),
        type: Math.random() > 0.5 ? "ihtiyac" : "yardim",
        category: "diger",
        urgency: Math.random() > 0.7 ? "yuksek" : "orta",
        description: "Canlı (mock) ihbar — sistem testi",
        location: loc,
        status: "acik",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reporter: { id: "live-bot", name: "Saha Botu", trustScore: 60 },
        source: "dolayli",
      };
      upsert(pin);
    }, 15_000);
    return () => clearInterval(interval);
  }, [enabled, upsert]);
}
