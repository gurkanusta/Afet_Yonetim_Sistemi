// İhbar/ilan kategorileri — UI'da dropdown listelerinde ve filtre çiplerinde kullanılır.
export type NeedCategory = "su" | "gida" | "tibbi" | "barinma" | "diger";
export type OfferCategory = "gida_dagitim" | "su_tasima" | "insaat" | "ulasim" | "diger";

export type Urgency = "dusuk" | "orta" | "yuksek";

// Pin durumu — kapalı olanlar haritada gri ve filtrelenebilir.
export type IncidentStatus = "acik" | "dogrulandi" | "kapali" | "sahte";

// Pin tipi vatandaş ihtiyacı mı yardım sunumu mu ayrımını yapar.
export type IncidentType = "ihtiyac" | "yardim";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Incident {
  id: string;
  type: IncidentType;
  category: NeedCategory | OfferCategory;
  urgency: Urgency;
  description: string;
  location: GeoPoint;
  status: IncidentStatus;
  createdAt: string;
  updatedAt: string;
  reporter: {
    id: string;
    name: string;
    phone?: string;
    trustScore: number;
  };
  // Birincil = ihbar sahibinin kendi bildirimi, dolaylı = üçüncü kişi tarafından
  source: "birincil" | "dolayli";
  verifiedBy?: string;
  helpersCount?: number; // yardım sunumlarında kaç kişi
}

export interface IncidentFilter {
  type?: IncidentType;
  category?: string;
  urgency?: Urgency;
  status?: IncidentStatus;
  search?: string;
}

export interface CreateNeedPayload {
  category: NeedCategory;
  urgency: Urgency;
  description: string;
  location: GeoPoint;
}

export interface CreateOfferPayload {
  category: OfferCategory;
  helpersCount: number;
  description: string;
  location: GeoPoint;
}
