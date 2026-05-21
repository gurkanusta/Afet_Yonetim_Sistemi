# Afet Yönetim Sistemi — Frontend

Next.js 14 (App Router) + TypeScript ile geliştirilmiş, vatandaş bildirimleri, saha
koordinasyonu ve AFAD/STK merkezi yönetim için tek platform. Tamamen Türkçe,
mobile-first, kriz anında saniyeler içinde işlem yapılabilen sade bir arayüz.

## Özellikler

- **3 rollü RBAC**: Vatandaş, Saha Koordinatörü (Muhtar), AFAD/STK Yöneticisi
- **Zorunlu kimlik doğrulama**: E-Devlet OAuth 2.0 ve SMS OTP (anonim erişim kapalı)
- **Canlı harita**: Leaflet + OpenStreetMap, aciliyet renkleri, real-time pin güncellemeleri
- **İhbar/yardım modal'ları**: Konum picker, kategori, aciliyet ve açıklama
- **Koordinatör paneli**: İstatistikler, ihbar tablosu, doğrulama aksiyonları
- **Admin war-room**: Çoklu bölge harita, kullanıcı yönetimi, sistem ayarları
- **Mock servis katmanı**: Backend olmadan tüm akış tarayıcıda çalışır

## Hızlı Başlangıç

```bash
# 1. Bağımlılıkları kur
npm install

# 2. Env dosyasını oluştur
cp .env.local.example .env.local
# (Mock mod varsayılan açık; backend bağlanınca NEXT_PUBLIC_MOCK_API=false yap)

# 3. Geliştirme sunucusunu başlat
npm run dev
# http://localhost:3000
```

## Demo Kullanımı (Mock Mode)

1. `http://localhost:3000` → otomatik `/login`'e yönlendirir
2. **SMS ile Giriş**: Herhangi bir geçerli TR cep (5XX XXX XX XX) → OTP kodu **`123456`**
3. **E-Devlet ile Giriş**: Mock callback'e yönlendirir, otomatik vatandaş hesabı oluşturur
4. **Kayıt Ol**: "AFAD/STK Temsilcisi" seçilirse admin, "Muhtar" seçilirse koordinatör hesabı
   üretilir (mock); doğrudan ilgili panele yönlendirir

### Rolleri Test Etme

Geliştirme amaçlı tarayıcı konsoluna:
```js
// Mevcut oturumda rolü değiştir (sonra sayfayı yenile)
JSON.parse(localStorage.getItem("afet.auth")).state
```
ile mevcut rolü görüp `setRole("admin"|"koordinator"|"vatandas")` çağrılabilir.

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu (HMR ile) |
| `npm run build` | Production build |
| `npm start` | Build çıktısını çalıştır |
| `npm run lint` | ESLint |
| `npm run type-check` | TypeScript tip kontrolü |

## Dizin Yapısı

```
src/
├── app/                  # Next.js App Router (rol bazlı route grupları)
│   ├── (auth)/           # /login, /register, /otp, /edevlet/callback
│   ├── (citizen)/        # /dashboard, /profile
│   ├── (coordinator)/    # /coordinator/{dashboard,incidents,map,reports}
│   └── (admin)/          # /admin/{dashboard,users,team,settings}
├── components/
│   ├── common/           # Button, Input, Modal, Card, Badge, vb.
│   ├── auth/             # EDevletButton, SmsLoginForm, OtpInput
│   ├── map/              # MapView, PinPopup, MapFilters, LocationPicker
│   ├── citizen/          # NeedRequestModal, OfferHelpModal, BottomNav, TopBar
│   ├── coordinator/      # Sidebar, StatsGrid, IncidentTable, IncidentDetailPanel
│   └── admin/            # WarRoomView, UserManagementTable, SettingsPanel
├── hooks/                # useAuth, useGeolocation, useIncidents, useSocketMock, vb.
├── services/             # apiClient (axios) + mockAdapter + endpoint servisleri
├── stores/               # Zustand: auth, incidents, ui
├── types/                # auth, incident, user, report, api
├── utils/                # formatPhone, formatDate, geoUtils, classNames, constants
└── lib/                  # Zod şemaları (login, register, otp, need, offer)
```

## Mock Mod vs Gerçek Backend

`services/apiClient.ts` tek bir `request()` fonksiyonu sunar:
- `NEXT_PUBLIC_MOCK_API=true` (varsayılan) → `mockAdapter`'a düşer, localStorage'da
  veri tutar, 350ms gecikme ile cevap döner.
- `NEXT_PUBLIC_MOCK_API=false` → `NEXT_PUBLIC_API_BASE_URL`'e gerçek axios isteği.

Tüm service'ler (`authService`, `incidentService`, vb.) bu fonksiyon üzerinden
çağrı yapar. **Backend bağlanırken servis kodu değişmez** — sadece env değişir.

### Beklenen Backend Endpoint'leri

```
POST   /auth/sms/request          { phone }
POST   /auth/sms/verify           { phone, code } → { user, token }
POST   /auth/register             RegisterPayload → { user, token }
POST   /auth/edevlet/exchange     { code } → { user, token }
POST   /auth/logout

GET    /incidents?page&pageSize   → Paginated<Incident>
POST   /incidents/need            CreateNeedPayload → Incident
POST   /incidents/offer           CreateOfferPayload → Incident
PATCH  /incidents/:id/verify      → Incident
PATCH  /incidents/:id/fake        → Incident
PATCH  /incidents/:id/close       → Incident

GET    /users                     → ManagedUser[]
PATCH  /users/:id/block           → ManagedUser
PATCH  /users/:id/unblock         → ManagedUser
POST   /users/invite              { email, role }

GET    /reports/summary?start&end → ReportSummary

GET    /settings                  → SystemSettings
PUT    /settings                  SystemSettings → SystemSettings
```

Tüm yanıtlar `{ success, data, message? }` sarmalayıcısı ile dönmeli
(apiClient `data.data`'yı çıkarır).

## Teknoloji Yığını

| Katman | Teknoloji |
|---|---|
| Framework | Next.js 14 (App Router) + React 18 + TypeScript 5 |
| Stil | Tailwind CSS 3 |
| Harita | Leaflet 1.9 + React-Leaflet 4 + OpenStreetMap |
| State | Zustand (persist) |
| Form | React Hook Form + Zod |
| HTTP | Axios (interceptor: token, 401/403/500) |
| Real-time | socket.io-client (mock'ta interval) |
| Grafik | Recharts |
| Toast | react-hot-toast |
| Tarih | date-fns/locale/tr |

## Güvenlik

- Token tüm isteklerde `Authorization: Bearer ...` header'ı olarak gönderilir
- 401 alındığında oturum temizlenir, /login'e yönlendirilir
- E-Devlet akışında `state` parametresi `sessionStorage`'da tutulur (CSRF koruma)
- Anonim erişim yok — tüm dashboard route'larında `useRoleGuard`
- KVKK ve kullanım şartları onayı zorunlu

## Erişilebilirlik

- Tüm interaktif öğelerde `aria-label`
- WCAG AA renk kontrastı
- Modal'lar ESC ile kapanır, body scroll kilitlenir
- Klavye navigasyonu (Tab, Enter, Shift+Tab, OK tuşları OTP'de)
- Form hatalarında `role="alert"`

## Performans Notları

- Leaflet `next/dynamic` ile yalnızca client'ta yüklenir (SSR'de yok)
- `CircleMarker` (özel ikon olmadan) marker çokluğunda hızlıdır
- Tailwind tüm CSS'i tek bir purged build'e indirir → bundle <50MB
- Tarih ve grafik kütüphaneleri ağırdır — sadece koordinator/admin sayfalarında yüklenir
  (route bazlı kod ayrımı App Router otomatik yapar)

## Kapsam Dışı / Gelecek İterasyon

- PWA / offline service worker (cache stratejisi `services/` katmanında planlı)
- Push notification
- Çoklu dil (i18n)
- CSV/PDF gerçek dosya üretimi (şu an mock toast)
- E2E test paketi

## Lisans

Bu proje açık kaynak afet platformlarının (Açık Yazılım Ağı, Afet Haritası,
Deprem İmece) ruhuyla kamu yararına geliştirilmektedir.
