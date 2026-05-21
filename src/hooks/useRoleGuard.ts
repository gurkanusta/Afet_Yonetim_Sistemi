"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./useAuth";
import type { UserRole } from "@/types/auth";

/**
 * Sayfa düzeyinde rol kontrolü. Yetkisiz kullanıcıyı /login'e atar; rolü
 * uygun değilse kendi panel ana sayfasına yönlendirir.
 */
export function useRoleGuard(allowed: UserRole[]) {
  const router = useRouter();
  const { isAuthenticated, role, hydrated } = useAuth();

  useEffect(() => {
    // Zustand persist async rehydrate olduğu için,
    // hydration tamamlanana kadar bekle.
    if (!hydrated) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    if (role && !allowed.includes(role)) {
      const home =
        role === "admin"
          ? "/admin/dashboard"
          : role === "koordinator"
            ? "/coordinator/dashboard"
            : "/dashboard";
      router.replace(home);
    }
  }, [isAuthenticated, role, allowed, router, hydrated]);
}
