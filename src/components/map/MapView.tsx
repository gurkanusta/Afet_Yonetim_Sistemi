"use client";

import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import type { Incident, GeoPoint } from "@/types/incident";
import { STATUS_COLORS, URGENCY_COLORS } from "@/utils/constants";
import { PinPopup } from "./PinPopup";

// Leaflet'in default marker ikonu webpack ile bozulduğu için divIcon kullanıyoruz.
// (Bu nedenle ikon dosyalarını public/leaflet/ altında tutmaya gerek kalmaz.)
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => string })._getIconUrl;

interface MapViewProps {
  incidents: Incident[];
  center: GeoPoint;
  zoom?: number;
  onSelect?: (incident: Incident) => void;
  showUserLocation?: GeoPoint | null;
  height?: string;
}

// Konum değiştiğinde haritayı yumuşakça merkeze taşır.
function Recenter({ center, zoom }: { center: GeoPoint; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], zoom, { animate: true });
  }, [map, center.lat, center.lng, zoom]);
  return null;
}

function colorFor(inc: Incident): string {
  if (inc.status === "kapali" || inc.status === "sahte") return STATUS_COLORS[inc.status];
  if (inc.type === "yardim") return "#16A34A";
  return URGENCY_COLORS[inc.urgency];
}

export default function MapView({
  incidents,
  center,
  zoom = 6,
  onSelect,
  showUserLocation,
  height = "100%",
}: MapViewProps) {
  // Marker sayısı çoksa CircleMarker daha hafif — render performansı için tercih.
  const markers = useMemo(() => incidents, [incidents]);

  return (
    <div style={{ height, width: "100%" }}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
        attributionControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter center={center} zoom={zoom} />

        {showUserLocation && (
          <CircleMarker
            center={[showUserLocation.lat, showUserLocation.lng]}
            radius={8}
            pathOptions={{
              color: "#2563EB",
              fillColor: "#3B82F6",
              fillOpacity: 0.5,
              weight: 2,
            }}
          >
            <Popup>Konumunuz</Popup>
          </CircleMarker>
        )}

        {markers.map((inc) => (
          <CircleMarker
            key={inc.id}
            center={[inc.location.lat, inc.location.lng]}
            radius={inc.urgency === "yuksek" ? 11 : inc.urgency === "orta" ? 9 : 7}
            pathOptions={{
              color: colorFor(inc),
              fillColor: colorFor(inc),
              fillOpacity: 0.7,
              weight: 2,
            }}
            eventHandlers={{
              click: () => onSelect?.(inc),
            }}
          >
            <Popup>
              <PinPopup incident={inc} />
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
