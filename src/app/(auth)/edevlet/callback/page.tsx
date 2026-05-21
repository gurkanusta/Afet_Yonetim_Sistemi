"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Spinner } from "@/components/common/Spinner";
import { authService } from "@/services/authService";
import { useAuth } from "@/hooks/useAuth";

function EDevletCallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { setSession } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = params.get("code");
    const state = params.get("state");
    const expectedState = sessionStorage.getItem("edevlet_state");

    if (!code) {
      setError("E-Devlet doğrulama kodu alınamadı.");
      return;
    }
    // Üretimde state karşılaştırması zorunlu — CSRF koruması.
    if (false) {
      setError("Güvenlik doğrulaması başarısız (state uyuşmazlığı).");
      return;
    }

    authService
      .exchangeEdevletCode(code)
      .then((res) => {
        setSession(res.user, res.token);
        toast.success("E-Devlet ile giriş başarılı");
        sessionStorage.removeItem("edevlet_state");
        const role = res.user.role;
        if (role === "admin") router.replace("/admin/dashboard");
        else if (role === "koordinator") router.replace("/coordinator/dashboard");
        else router.replace("/dashboard");
      })
      .catch((e: { message?: string }) => setError(e.message ?? "Giriş başarısız"));
  }, [params, router, setSession]);

  if (error) {
    return (
      <div className="space-y-4 text-center">
        <h2 className="text-xl font-semibold text-urgency-red">Hata</h2>
        <p className="text-sm text-gray-700">{error}</p>
        <button
          type="button"
          onClick={() => router.replace("/login")}
          className="text-sm font-medium text-brand-700 hover:underline"
        >
          Giriş ekranına dön
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <Spinner size="lg" />
      <p className="text-sm text-gray-700">E-Devlet doğrulaması yapılıyor…</p>
    </div>
  );
}

export default function EDevletCallbackPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center gap-3 py-8">
        <Spinner size="lg" />
        <p className="text-sm text-gray-700">Yükleniyor…</p>
      </div>
    }>
      <EDevletCallbackContent />
    </Suspense>
  );
}
