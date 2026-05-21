"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import { MdMyLocation } from "react-icons/md";
import type { GeoPoint } from "@/types/incident";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => string })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface LocationPickerProps {
  value: GeoPoint;
  onChange: (point: GeoPoint) => void;
}

function ClickCatcher({ onPick }: { onPick: (p: GeoPoint) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function Recenter({ point }: { point: GeoPoint }) {
  const map = useMap();
  useEffect(() => {
    map.setView([point.lat, point.lng], map.getZoom(), { animate: true });
  }, [map, point.lat, point.lng]);
  return null;
}

export default function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [point, setPoint] = useState<GeoPoint>(value);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    setPoint(value);
  }, [value.lat, value.lng]);

  const useMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p: GeoPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPoint(p);
        onChange(p);
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Haritaya tıklayarak konum seçin veya butonu kullanın.
        </p>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          <MdMyLocation className="h-3.5 w-3.5" />
          {locating ? "Bulunuyor..." : "Konumumu Kullan"}
        </button>
      </div>
      <div className="h-56 w-full overflow-hidden rounded-lg border border-gray-200">
        <MapContainer
          center={[point.lat, point.lng]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Recenter point={point} />
          <ClickCatcher
            onPick={(p) => {
              setPoint(p);
              onChange(p);
            }}
          />
          <Marker position={[point.lat, point.lng]} />
        </MapContainer>
      </div>
      <p className="text-xs text-gray-500">
        Seçili konum: {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
      </p>
    </div>
  );
}
