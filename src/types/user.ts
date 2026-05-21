import type { UserRole } from "./auth";

export interface ManagedUser {
  id: string;
  fullName: string;
  phone: string;
  neighborhood: string;
  role: UserRole;
  trustScore: number;
  blocked: boolean;
  blockedReason?: string;
  ipAddress?: string;
  lastActiveAt: string;
  reportsCount: number;
  flagsCount: number; // Şüpheli aktivite sayısı
}

export interface UserFilter {
  role?: UserRole;
  minTrust?: number;
  maxTrust?: number;
  search?: string;
  onlySuspicious?: boolean;
}
