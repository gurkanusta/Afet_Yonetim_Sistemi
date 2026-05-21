"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MdHealthAndSafety, MdAddAlert, MdVolunteerActivism, MdLogout, MdPerson } from "react-icons/md";
import { Button } from "@/components/common/Button";
import { useAuth } from "@/hooks/useAuth";
import { useUiStore } from "@/stores/uiStore";
import { authService } from "@/services/authService";
import toast from "react-hot-toast";

// Masaüstü üst menü — alt menü ile aynı aksiyonlar, geniş ekranlar için.
export function TopBar() {
  const { user, clear } = useAuth();
  const openModal = useUiStore((s) => s.openModal);
  const router = useRouter();

  const onLogout = async () => {
    try {
      await authService.logout();
    } catch {
      /* mock — yine de session temizliyoruz */
    }
    clear();
    toast.success("Çıkış yapıldı");
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-30 hidden border-b border-slate-100 bg-white/75 backdrop-blur-md sm:block shadow-sm shadow-slate-100/50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <Link href="/dashboard" className="flex items-center gap-2.5 transition-transform duration-300 hover:scale-102">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white shadow-md shadow-brand-500/20">
            <MdHealthAndSafety className="h-6 w-6" />
          </span>
          <span className="font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-brand-900 to-slate-900 bg-clip-text text-transparent">
            Afet Yönetim Sistemi
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="danger"
            leftIcon={<MdAddAlert />}
            onClick={() => openModal("need")}
            className="shadow-md shadow-red-500/10"
          >
            İhtiyacım Var
          </Button>
          <Button
            size="sm"
            variant="primary"
            className="!from-emerald-600 !to-emerald-700 hover:!from-emerald-700 hover:!to-emerald-800 shadow-md shadow-emerald-500/10"
            leftIcon={<MdVolunteerActivism />}
            onClick={() => openModal("offer")}
          >
            Yardım Sağlayabilirim
          </Button>
          <div className="h-5 w-px bg-slate-200 mx-2" />
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-200"
          >
            <MdPerson className="h-5 w-5 text-slate-400" />
            {user?.fullName ?? "Profil"}
          </Link>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Çıkış yap"
            className="rounded-xl border border-transparent p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors"
          >
            <MdLogout className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
