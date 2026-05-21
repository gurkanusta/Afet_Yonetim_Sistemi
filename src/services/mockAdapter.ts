import { storage } from "@/utils/storage";
import { STORAGE_KEYS } from "@/utils/constants";
import { jitter } from "@/utils/geoUtils";
import type { RequestArgs } from "./apiClient";
import type {
  AuthResponse,
  AuthUser,
  OtpVerifyPayload,
  RegisterPayload,
  SmsLoginPayload,
} from "@/types/auth";
import type {
  CreateNeedPayload,
  CreateOfferPayload,
  Incident,
  IncidentStatus,
} from "@/types/incident";
import type { ManagedUser } from "@/types/user";
import type { ReportSummary, SystemSettings } from "@/types/report";
import type { Paginated } from "@/types/api";

// Mock adapter — backend yokken tüm uygulamayı çalıştırır.
// Veriyi tarayıcı belleğinde (localStorage'da) tutar. Tek env değişkeniyle
// (NEXT_PUBLIC_MOCK_API) anahtarlanır.

export const isMockMode = (): boolean => true;

const MOCK_LATENCY_MS = 350;
const wait = (ms = MOCK_LATENCY_MS) => new Promise((r) => setTimeout(r, ms));

// Mock OTP — herhangi bir geçerli telefon için bu kod kabul edilir.
const MAGIC_OTP = "123456";

// Türkiye demo merkezi: Hatay/Antakya yakını — afet senaryosuna en yakın bölge.
const DEMO_CENTER = { lat: 36.2, lng: 36.16 };

// İlk açılışta seed verisi yoksa, demo amaçlı 30 ihbar üretilir.
function seedIncidentsIfEmpty(): Incident[] {
  const existing = storage.get<Incident[] | null>(STORAGE_KEYS.INCIDENTS_CACHE, null);
  if (existing && existing.length > 0) return existing;

  const categories = ["su", "gida", "tibbi", "barinma", "diger"] as const;
  const offerCategories = ["gida_dagitim", "su_tasima", "insaat", "ulasim"] as const;
  const urgencies = ["dusuk", "orta", "yuksek"] as const;
  const statuses: IncidentStatus[] = ["acik", "acik", "acik", "dogrulandi", "kapali"];

  const seeded: Incident[] = Array.from({ length: 30 }).map((_, i) => {
    const isNeed = i % 3 !== 0;
    const loc = jitter(DEMO_CENTER, 25);
    const category = isNeed
      ? categories[i % categories.length]
      : offerCategories[i % offerCategories.length];
    return {
      id: `mock-${Date.now()}-${i}`,
      type: isNeed ? "ihtiyac" : "yardim",
      category,
      urgency: urgencies[i % urgencies.length],
      description: isNeed
        ? "Acil ihtiyaç bildirimi (demo veri)"
        : "Yardım sağlanabilir (demo veri)",
      location: loc,
      status: statuses[i % statuses.length],
      createdAt: new Date(Date.now() - i * 60_000 * 13).toISOString(),
      updatedAt: new Date(Date.now() - i * 60_000 * 8).toISOString(),
      reporter: {
        id: `user-${i}`,
        name: `Demo Kullanıcı ${i + 1}`,
        phone: `+90 5${(30 + i).toString().padStart(2, "0")} 000 00 00`,
        trustScore: 40 + ((i * 7) % 60),
      },
      source: i % 4 === 0 ? "dolayli" : "birincil",
      helpersCount: isNeed ? undefined : 1 + (i % 8),
    };
  });
  storage.set(STORAGE_KEYS.INCIDENTS_CACHE, seeded);
  return seeded;
}

function getIncidents(): Incident[] {
  return seedIncidentsIfEmpty();
}
function saveIncidents(list: Incident[]): void {
  storage.set(STORAGE_KEYS.INCIDENTS_CACHE, list);
}

function seedUsers(): ManagedUser[] {
  const cached = storage.get<ManagedUser[] | null>("afet.users.cache", null);
  if (cached && cached.length > 0) return cached;
  const list: ManagedUser[] = Array.from({ length: 25 }).map((_, i) => ({
    id: `mu-${i}`,
    fullName: `Test Kullanıcı ${i + 1}`,
    phone: `+90 5${(30 + i).toString().padStart(2, "0")} 123 45 67`,
    neighborhood: i % 3 === 0 ? "Hatay - Antakya" : "İstanbul - Kadıköy",
    role: i % 10 === 0 ? "admin" : i % 5 === 0 ? "koordinator" : "vatandas",
    trustScore: 20 + ((i * 11) % 80),
    blocked: i % 9 === 0,
    blockedReason: i % 9 === 0 ? "Şüpheli aktivite tespit edildi" : undefined,
    ipAddress: `10.0.${i % 256}.${(i * 7) % 256}`,
    lastActiveAt: new Date(Date.now() - i * 3600_000).toISOString(),
    reportsCount: i * 2,
    flagsCount: i % 4,
  }));
  storage.set("afet.users.cache", list);
  return list;
}

// --- AUTH ---
async function handleAuth<T>(args: RequestArgs): Promise<T> {
  await wait();
  if (args.url === "/auth/sms/request") {
    const { phone } = args.body as SmsLoginPayload;
    storage.set(STORAGE_KEYS.PENDING_PHONE, phone);
    return { sent: true } as T;
  }
  if (args.url === "/auth/sms/verify") {
    const { code, phone } = args.body as OtpVerifyPayload;
    if (code !== MAGIC_OTP) {
      throw { status: 400, message: "OTP kodu hatalı. Mock kodu: 123456" };
    }
    const user: AuthUser = {
      id: "u-demo",
      fullName: "Demo Vatandaş",
      phone,
      neighborhood: "Hatay - Antakya",
      role: "vatandas",
      trustScore: 72,
      verified: true,
      createdAt: new Date().toISOString(),
    };
    return { user, token: "mock-token-" + Date.now() } as T;
  }
  if (args.url === "/auth/register") {
    const p = args.body as RegisterPayload;
    const user: AuthUser = {
      id: "u-" + Date.now(),
      fullName: p.fullName,
      phone: p.phone,
      neighborhood: p.neighborhood,
      role:
        p.identityType === "afad_stk"
          ? "admin"
          : p.identityType === "muhtar"
            ? "koordinator"
            : "vatandas",
      trustScore: 50,
      verified: false,
      createdAt: new Date().toISOString(),
    };
    const res: AuthResponse = { user, token: "mock-token-" + Date.now() };
    return res as T;
  }
  if (args.url === "/auth/edevlet/exchange") {
    const user: AuthUser = {
      id: "u-edevlet",
      fullName: "E-Devlet Kullanıcısı",
      phone: "+90 555 000 11 22",
      neighborhood: "Ankara - Çankaya",
      role: "vatandas",
      trustScore: 90,
      verified: true,
      createdAt: new Date().toISOString(),
    };
    return { user, token: "mock-edevlet-" + Date.now() } as T;
  }
  if (args.url === "/auth/logout") {
    return { ok: true } as T;
  }
  throw { status: 404, message: "Mock endpoint bulunamadı: " + args.url };
}

// --- INCIDENTS ---
async function handleIncidents<T>(args: RequestArgs): Promise<T> {
  await wait();
  const all = getIncidents();

  if (args.method === "GET" && args.url === "/incidents") {
    const page = Number(args.params?.page ?? 1);
    const pageSize = Number(args.params?.pageSize ?? 50);
    const start = (page - 1) * pageSize;
    const items = all.slice(start, start + pageSize);
    const result: Paginated<Incident> = { items, total: all.length, page, pageSize };
    return result as T;
  }
  if (args.method === "POST" && args.url === "/incidents/need") {
    const p = args.body as CreateNeedPayload;
    const newIncident: Incident = {
      id: "inc-" + Date.now(),
      type: "ihtiyac",
      category: p.category,
      urgency: p.urgency,
      description: p.description,
      location: p.location,
      status: "acik",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reporter: {
        id: "u-demo",
        name: "Demo Vatandaş",
        trustScore: 72,
      },
      source: "birincil",
    };
    saveIncidents([newIncident, ...all]);
    return newIncident as T;
  }
  if (args.method === "POST" && args.url === "/incidents/offer") {
    const p = args.body as CreateOfferPayload;
    const newIncident: Incident = {
      id: "inc-" + Date.now(),
      type: "yardim",
      category: p.category,
      urgency: "dusuk",
      description: p.description,
      location: p.location,
      status: "acik",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reporter: { id: "u-demo", name: "Demo Vatandaş", trustScore: 72 },
      source: "birincil",
      helpersCount: p.helpersCount,
    };
    saveIncidents([newIncident, ...all]);
    return newIncident as T;
  }
  // /incidents/:id/action
  const actionMatch = args.url.match(/^\/incidents\/([^/]+)\/(verify|fake|close)$/);
  if (actionMatch && args.method === "PATCH") {
    const [, id, action] = actionMatch;
    const updated = all.map((inc) => {
      if (inc.id !== id) return inc;
      const next: Incident = { ...inc, updatedAt: new Date().toISOString() };
      if (action === "verify") next.status = "dogrulandi";
      if (action === "fake") next.status = "sahte";
      if (action === "close") next.status = "kapali";
      return next;
    });
    saveIncidents(updated);
    const found = updated.find((i) => i.id === id);
    if (!found) throw { status: 404, message: "İhbar bulunamadı" };
    return found as T;
  }
  throw { status: 404, message: "Mock endpoint bulunamadı: " + args.url };
}

// --- USERS / TEAM ---
async function handleUsers<T>(args: RequestArgs): Promise<T> {
  await wait();
  const users = seedUsers();
  if (args.method === "GET" && args.url === "/users") {
    return users as T;
  }
  const blockMatch = args.url.match(/^\/users\/([^/]+)\/block$/);
  if (blockMatch && args.method === "PATCH") {
    const id = blockMatch[1];
    const updated = users.map((u) =>
      u.id === id ? { ...u, blocked: true, blockedReason: "Yönetici tarafından engellendi" } : u,
    );
    storage.set("afet.users.cache", updated);
    return updated.find((u) => u.id === id) as T;
  }
  const unblockMatch = args.url.match(/^\/users\/([^/]+)\/unblock$/);
  if (unblockMatch && args.method === "PATCH") {
    const id = unblockMatch[1];
    const updated = users.map((u) =>
      u.id === id ? { ...u, blocked: false, blockedReason: undefined } : u,
    );
    storage.set("afet.users.cache", updated);
    return updated.find((u) => u.id === id) as T;
  }
  if (args.method === "POST" && args.url === "/users/invite") {
    return { ok: true } as T;
  }
  throw { status: 404, message: "Mock endpoint bulunamadı: " + args.url };
}

// --- REPORTS ---
async function handleReports<T>(args: RequestArgs): Promise<T> {
  await wait();
  if (args.method === "GET" && args.url === "/reports/summary") {
    const incidents = getIncidents();
    const byCategory = Object.entries(
      incidents.reduce<Record<string, number>>((acc, i) => {
        acc[i.category] = (acc[i.category] ?? 0) + 1;
        return acc;
      }, {}),
    ).map(([label, count]) => ({ label, count }));
    const byUrgency = Object.entries(
      incidents.reduce<Record<string, number>>((acc, i) => {
        acc[i.urgency] = (acc[i.urgency] ?? 0) + 1;
        return acc;
      }, {}),
    ).map(([label, count]) => ({ label, count }));
    const verified = incidents.filter((i) => i.status === "dogrulandi").length;
    const resolved = incidents.filter((i) => i.status === "kapali").length;
    const summary: ReportSummary = {
      range: {
        start: (args.params?.start as string) ?? new Date(Date.now() - 7 * 86400000).toISOString(),
        end: (args.params?.end as string) ?? new Date().toISOString(),
      },
      total: incidents.length,
      byCategory,
      byUrgency,
      verifiedRatio: incidents.length ? verified / incidents.length : 0,
      resolvedRatio: incidents.length ? resolved / incidents.length : 0,
    };
    return summary as T;
  }
  throw { status: 404, message: "Mock endpoint bulunamadı: " + args.url };
}

// --- SETTINGS ---
const defaultSettings: SystemSettings = {
  trustScoreMinVisible: 30,
  trustScoreVerifyBoost: 10,
  trustScoreFakePenalty: 25,
  gpsToleranceKm: 5,
  smsProvider: "generic",
  edevletEnabled: true,
};

async function handleSettings<T>(args: RequestArgs): Promise<T> {
  await wait();
  if (args.method === "GET" && args.url === "/settings") {
    return storage.get<SystemSettings>(STORAGE_KEYS.SETTINGS, defaultSettings) as T;
  }
  if (args.method === "PUT" && args.url === "/settings") {
    storage.set(STORAGE_KEYS.SETTINGS, args.body as SystemSettings);
    return args.body as T;
  }
  throw { status: 404, message: "Mock endpoint bulunamadı: " + args.url };
}

async function handleMessages<T>(args: RequestArgs): Promise<T> {
  await wait();
  if (args.method === "POST" && args.url === "/messages") {
    // Mesaj göndermeyi simüle et
    return { ok: true } as T;
  }
  throw { status: 404, message: "Mock endpoint bulunamadı: " + args.url };
}

// Tek giriş noktası — apiClient bu fonksiyonu çağırır.
export async function handleMockRequest<TResult, TBody = unknown>(
  args: RequestArgs<TBody>,
): Promise<TResult> {
  const normalized: RequestArgs<TBody> = { ...args, method: args.method ?? "GET" };
  if (normalized.url.startsWith("/auth")) return handleAuth<TResult>(normalized);
  if (normalized.url.startsWith("/incidents")) return handleIncidents<TResult>(normalized);
  if (normalized.url.startsWith("/users")) return handleUsers<TResult>(normalized);
  if (normalized.url.startsWith("/reports")) return handleReports<TResult>(normalized);
  if (normalized.url.startsWith("/settings")) return handleSettings<TResult>(normalized);
  if (normalized.url.startsWith("/messages")) return handleMessages<TResult>(normalized);
  throw { status: 404, message: "Mock endpoint bulunamadı: " + normalized.url };
}
