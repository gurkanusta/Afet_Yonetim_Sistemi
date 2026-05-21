"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdMap, MdAddAlert, MdVolunteerActivism, MdPerson } from "react-icons/md";
import { useUiStore } from "@/stores/uiStore";
import { cn } from "@/utils/classNames";

const itemBase =
  "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors";

// Mobil alt menü: kriz anında en hızlı erişilebilir aksiyonları üstte tutar.
export function BottomNav() {
  const pathname = usePathname();
  const openModal = useUiStore((s) => s.openModal);

  return (
    <nav
      aria-label="Vatandaş alt menü"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-slate-100/80 bg-white/80 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.04)] sm:hidden px-2 pb-safe"
    >
      <Link
        href="/dashboard"
        className={cn(
          itemBase,
          pathname === "/dashboard" ? "text-brand-600 font-bold scale-102" : "text-slate-400 hover:text-slate-600",
        )}
      >
        <MdMap className={cn("h-6 w-6 transition-transform duration-300", pathname === "/dashboard" && "text-brand-500 animate-pulse")} />
        <span className="text-[10px]">Harita</span>
      </Link>
      <button
        type="button"
        onClick={() => openModal("need")}
        className={cn(itemBase, "text-red-500 hover:text-red-600 font-bold")}
        aria-label="İhtiyacım Var"
      >
        <MdAddAlert className="h-6 w-6" />
        <span className="text-[10px]">İhtiyacım Var</span>
      </button>
      <button
        type="button"
        onClick={() => openModal("offer")}
        className={cn(itemBase, "text-emerald-500 hover:text-emerald-600 font-bold")}
        aria-label="Yardım Sağlayabilirim"
      >
        <MdVolunteerActivism className="h-6 w-6" />
        <span className="text-[10px]">Yardım Sun</span>
      </button>
      <Link
        href="/profile"
        className={cn(
          itemBase,
          pathname === "/profile" ? "text-brand-600 font-bold scale-102" : "text-slate-400 hover:text-slate-600",
        )}
      >
        <MdPerson className={cn("h-6 w-6 transition-transform duration-300", pathname === "/profile" && "text-brand-500")} />
        <span className="text-[10px]">Profil</span>
      </Link>
    </nav>
  );
}
