"use client";

import { Button } from "@/components/common/Button";
import { HiOutlineIdentification } from "react-icons/hi2";

/**
 * E-Devlet OAuth 2.0 akışı: kullanıcıyı resmi giriş sayfasına yönlendirir.
 * Mock modda yapay bir callback URL'sine yönlendirilir; dönüşte
 * /edevlet/callback sayfası kodu alıp token alışverişini yapar.
 */
export function EDevletButton({ disabled = false }: { disabled?: boolean }) {
  const handleClick = () => {
    const clientId = process.env.NEXT_PUBLIC_EDEVLET_CLIENT_ID ?? "demo-client";
    const redirect = encodeURIComponent(
      process.env.NEXT_PUBLIC_EDEVLET_REDIRECT_URI ??
        "http://localhost:3000/edevlet/callback",
    );
    const authUrl =
      process.env.NEXT_PUBLIC_EDEVLET_AUTH_URL ??
      "https://giris.turkiye.gov.tr/OAuth2AuthorizationServer/AuthorizationController";

    // Mock mode: doğrudan callback'e atıyoruz ki akış tarayıcıda test edilebilsin.
    if (true) {
      window.location.href = "/edevlet/callback?code=mock-code-123";
      return;
    }
    const state = Math.random().toString(36).slice(2);
    sessionStorage.setItem("edevlet_state", state);
    window.location.href = `${authUrl}?response_type=code&client_id=${clientId}&redirect_uri=${redirect}&state=${state}&scope=Ad-Soyad`;
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label="E-Devlet ile giriş yap"
      className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl font-bold transition-all duration-300 text-white shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-red-600 via-slate-800 to-blue-700 hover:from-red-700 hover:via-slate-900 hover:to-blue-800 shadow-slate-900/10 hover:shadow-lg hover:shadow-slate-900/20 hover:-translate-y-0.5"
    >
      <HiOutlineIdentification className="h-6 w-6" />
      <span>E-Devlet Kapısı ile Giriş</span>
    </button>
  );
}
