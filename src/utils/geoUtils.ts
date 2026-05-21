import type { GeoPoint } from "@/types/incident";

/** İki nokta arasındaki Haversine mesafesi (km). GPS doğrulama toleransında kullanılır. */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Verilen merkez etrafında jitter eklenmiş rastgele bir nokta (mock veri için). */
export function jitter(center: GeoPoint, radiusKm = 1): GeoPoint {
  const r = (radiusKm / 111) * Math.sqrt(Math.random());
  const t = 2 * Math.PI * Math.random();
  return {
    lat: center.lat + r * Math.cos(t),
    lng: center.lng + r * Math.sin(t),
  };
}
