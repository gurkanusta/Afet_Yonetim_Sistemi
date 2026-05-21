import type { ReactNode } from "react";
import { MdHealthAndSafety } from "react-icons/md";

// Auth route grubu — ortak sade arka plan, ortalanmış card.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-50/50 px-4 py-12 overflow-hidden">
      {/* Arka Plan Ambient Glow Küreleri */}
      <div className="ambient-orb bg-brand-400 h-96 w-96 -left-20 -top-20" />
      <div className="ambient-orb bg-red-400 h-96 w-96 -right-20 -bottom-20" />
      <div className="ambient-orb bg-indigo-400 h-80 w-80 left-1/3 top-1/4" style={{ animationDelay: "-2s" }} />

      <div className="relative z-10 w-full max-w-md animate-fade-in-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white shadow-xl shadow-brand-500/20 animate-glow-pulse">
            <MdHealthAndSafety className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-brand-900 to-slate-900 bg-clip-text text-transparent">
            Afet Yönetim Sistemi
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-500 max-w-xs">
            Hızlı yardım istemek veya koordinasyonu sağlamak için güvenli giriş yapın.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white/75 backdrop-blur-xl p-8 shadow-glass sm:p-10">
          {children}
        </div>

        <p className="mt-6 text-center text-xs font-semibold tracking-wide text-slate-400 uppercase">
          🛡️ Sistem anonim erişime kapalıdır. KVKK uyumludur.
        </p>
      </div>
    </div>
  );
}
