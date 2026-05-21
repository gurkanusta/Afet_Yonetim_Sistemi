// Sistemdeki tüm roller. Backend ile birebir aynı string'ler kullanılmalı.
export type UserRole = "vatandas" | "koordinator" | "admin";

// Kullanıcı türü kayıt sırasında seçilen kimlik türü. Koordinatör ve admin
// roller backend tarafında manuel onay sonrası aktive edilir.
export type IdentityType = "vatandas" | "muhtar" | "afad_stk";

export interface AuthUser {
  id: string;
  fullName: string;
  phone: string;
  neighborhood: string;
  role: UserRole;
  trustScore: number; // 0-100 arası güvenilirlik skoru
  verified: boolean;
  createdAt: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
}

export interface SmsLoginPayload {
  phone: string;
}

export interface OtpVerifyPayload {
  phone: string;
  code: string;
}

export interface RegisterPayload {
  fullName: string;
  phone: string;
  neighborhood: string;
  identityType: IdentityType;
  kvkkAccepted: boolean;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}
