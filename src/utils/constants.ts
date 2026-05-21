import type { UserRole } from "@/types/auth";
import type { NeedCategory, OfferCategory, Urgency, IncidentStatus } from "@/types/incident";

// Tek bir kaynak: rol etiketleri tüm UI'da bu sözlükten okunmalı.
export const ROLE_LABELS: Record<UserRole, string> = {
  vatandas: "Vatandaş",
  koordinator: "Saha Koordinatörü",
  admin: "AFAD / STK Yöneticisi",
};

export const NEED_CATEGORY_LABELS: Record<NeedCategory, string> = {
  su: "Su",
  gida: "Gıda",
  tibbi: "Tıbbi Yardım",
  barinma: "Barınma",
  diger: "Diğer",
};

export const OFFER_CATEGORY_LABELS: Record<OfferCategory, string> = {
  gida_dagitim: "Gıda Dağıtımı",
  su_tasima: "Su Taşıma",
  insaat: "İnşaat / Onarım",
  ulasim: "Ulaşım Desteği",
  diger: "Diğer",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  dusuk: "Düşük",
  orta: "Orta",
  yuksek: "Yüksek",
};

export const STATUS_LABELS: Record<IncidentStatus, string> = {
  acik: "Açık",
  dogrulandi: "Doğrulandı",
  kapali: "Kapalı",
  sahte: "Sahte İhbar",
};

// Pin renkleri — Tailwind sınıflarıyla eşleşmesi için brief'teki paletten.
export const URGENCY_COLORS: Record<Urgency, string> = {
  yuksek: "#DC2626",
  orta: "#F59E0B",
  dusuk: "#16A34A",
};

export const STATUS_COLORS: Record<IncidentStatus, string> = {
  acik: "#DC2626",
  dogrulandi: "#2563EB",
  kapali: "#6B7280",
  sahte: "#111827",
};

// Demo için Türkiye'deki büyük şehirler — gerçek backend mahalle servisi gelene
// kadar dropdown'larda kullanılır.
export const NEIGHBORHOODS = [
  "İstanbul - Kadıköy",
  "İstanbul - Beşiktaş",
  "İstanbul - Üsküdar",
  "İstanbul - Bakırköy",
  "Ankara - Çankaya",
  "Ankara - Keçiören",
  "Ankara - Mamak",
  "İzmir - Konak",
  "İzmir - Karşıyaka",
  "İzmir - Bornova",
  "Hatay - Antakya",
  "Hatay - Defne",
  "Kahramanmaraş - Onikişubat",
  "Kahramanmaraş - Dulkadiroğlu",
  "Gaziantep - Şahinbey",
  "Gaziantep - Şehitkamil",
  "Adıyaman - Merkez",
  "Malatya - Battalgazi",
  "Diyarbakır - Bağlar",
  "Şanlıurfa - Haliliye",
];

export const OTP_RESEND_SECONDS = 60;
export const OTP_EXPIRY_SECONDS = 300; // 5 dakika

// Storage key'leri — değişiklik gerektiğinde tek noktadan düzenlenir.
export const STORAGE_KEYS = {
  AUTH: "afet.auth",
  PENDING_PHONE: "afet.pendingPhone",
  INCIDENTS_CACHE: "afet.incidents.cache",
  SETTINGS: "afet.settings",
} as const;
