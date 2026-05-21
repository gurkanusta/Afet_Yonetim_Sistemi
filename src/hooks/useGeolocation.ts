"use client";

import { useEffect, useState } from "react";
import type { GeoPoint } from "@/types/incident";

interface State {
  coords: GeoPoint | null;
  error: string | null;
  loading: boolean;
}

/**
 * Tarayıcı geolocation API'sini ince sarar. İlk render'da konum izni ister,
 * reddedilirse Türkiye merkez koordinatına düşer.
 */
export function useGeolocation(fallback: GeoPoint) {
  const [state, setState] = useState<State>({ coords: null, error: null, loading: true });

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setState({ coords: fallback, error: "Tarayıcı konum desteklemiyor", loading: false });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({
          coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          error: null,
          loading: false,
        }),
      (err) =>
        setState({ coords: fallback, error: err.message, loading: false }),
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 30_000 },
    );
    // fallback referans olarak değişmediği sürece tekrar tetiklemiyoruz.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}
