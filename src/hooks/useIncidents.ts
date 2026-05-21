"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import { incidentService } from "@/services/incidentService";
import { useIncidentsStore } from "@/stores/incidentsStore";

/** İlk yüklemede ihbarları çeker, store'a yazar. */
export function useIncidents() {
  const items = useIncidentsStore((s) => s.items);
  const loading = useIncidentsStore((s) => s.loading);
  const setItems = useIncidentsStore((s) => s.setItems);
  const setLoading = useIncidentsStore((s) => s.setLoading);

  useEffect(() => {
    let active = true;
    setLoading(true);
    incidentService
      .list(1, 200)
      .then((res) => {
        if (!active) return;
        setItems(res.items);
      })
      .catch(() => {
        toast.error("İhbarlar yüklenemedi.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { items, loading };
}
