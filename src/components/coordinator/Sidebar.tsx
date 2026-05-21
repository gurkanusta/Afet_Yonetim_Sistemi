"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MdDashboard,
  MdListAlt,
  MdMap,
  MdAssessment,
  MdGroups,
  MdLogout,
  MdSettings,
  MdHealthAndSafety,
  MdPeopleAlt,
} from "react-icons/md";
import toast from "react-hot-toast";

import { cn } from "@/utils/classNames";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/authService";
import { ROLE_LABELS } from "@/utils/constants";
import type { UserRole } from "@/types/auth";

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const ITEMS: SidebarItem[] = [
  {
    href: "/coordinator/dashboard",
    label: "Dashboard",
    icon: <MdDashboard />,
    roles: ["koordinator", "admin"],
  },
  {
    href: "/coordinator/incidents",
    label: "İhbarlar",
    icon: <MdListAlt />,
    roles: ["koordinator", "admin"],
  },
  {
    href: "/coordinator/map",
    label: "Harita",
    icon: <MdMap />,
    roles: ["koordinator", "admin"],
  },
  {
    href: "/coordinator/reports",
    label: "Raporlar",
    icon: <MdAssessment />,
    roles: ["koordinator", "admin"],
  },
  {
    href: "/admin/team",
    label: "Ekip Yönetimi",
    icon: <MdGroups />,
    roles: ["admin"],
  },
  {
    href: "/admin/users",
    label: "Kullanıcı Yönetimi",
    icon: <MdPeopleAlt />,
    roles: ["admin"],
  },
  {
    href: "/admin/settings",
    label: "Sistem Ayarları",
    icon: <MdSettings />,
    roles: ["admin"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clear } = useAuth();
  if (!user) return null;

  const onLogout = async () => {
    try {
      await authService.logout();
    } catch {
      /* mock */
    }
    clear();
    toast.success("Çıkış yapıldı");
    router.replace("/login");
  };

  const visible = ITEMS.filter((i) => i.roles.includes(user.role));

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-slate-400">
      <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-600 text-white shadow-lg shadow-brand-500/20">
          <MdHealthAndSafety className="h-6 w-6" />
        </span>
        <div>
          <p className="text-sm font-extrabold tracking-tight text-white">Afet Kontrol</p>
          <p className="text-xs font-semibold text-slate-400">{ROLE_LABELS[user.role]}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
        {visible.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 py-2.5 px-3 text-sm font-semibold transition-all duration-200 border-l-4",
                active
                  ? "bg-slate-900 text-white border-brand-500 rounded-r-xl shadow-inner shadow-slate-950/40"
                  : "text-slate-400 hover:text-white hover:bg-slate-900/50 border-transparent rounded-xl",
              )}
            >
              <span className={cn("text-xl transition-transform duration-300", active && "scale-110 text-brand-400")}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-4">
        <div className="mb-3 rounded-2xl bg-slate-900/40 border border-slate-850/80 px-4 py-3.5 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Oturum Açan</p>
          <p className="truncate text-sm font-bold text-white mt-0.5">
            {user.fullName}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3.5 rounded-xl border border-transparent px-4 py-3 text-sm font-bold text-slate-400 hover:bg-red-950/30 hover:text-red-400 hover:border-red-900/30 transition-all duration-200"
        >
          <MdLogout className="h-5 w-5" />
          Çıkış Yap
        </button>
      </div>
    </aside>
  );
}
