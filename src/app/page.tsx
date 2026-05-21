"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Spinner } from "@/components/common/Spinner";

// Kök sayfa: kullanıcı oturum durumuna ve rolüne göre uygun panele yönlendirir.
export default function RootRedirectPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const checkHydrationAndRedirect = () => {
      // Zustand persist hydration durumunu güvenli şekilde denetler
      if (!useAuthStore.persist.hasHydrated()) {
        setTimeout(checkHydrationAndRedirect, 50);
        return;
      }

      const state = useAuthStore.getState();
      const isAuthenticated = !!state.token;
      const role = state.user?.role ?? null;

      if (!isAuthenticated) {
        router.replace("/login");
      } else if (role === "admin") {
        router.replace("/admin/dashboard");
      } else if (role === "koordinator") {
        router.replace("/coordinator/dashboard");
      } else {
        router.replace("/dashboard");
      }
    };

    checkHydrationAndRedirect();
  }, [mounted, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <Spinner size="lg" label="Yönlendiriliyor" />
    </div>
  );
}
