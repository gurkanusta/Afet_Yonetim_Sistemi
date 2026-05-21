"use client";

import type { ReactNode } from "react";
import { TopBar } from "@/components/citizen/TopBar";
import { BottomNav } from "@/components/citizen/BottomNav";
import { NeedRequestModal } from "@/components/citizen/NeedRequestModal";
import { OfferHelpModal } from "@/components/citizen/OfferHelpModal";
import { IncidentDetailModal } from "@/components/citizen/IncidentDetailModal";
import { useRoleGuard } from "@/hooks/useRoleGuard";

export default function CitizenLayout({ children }: { children: ReactNode }) {
  useRoleGuard(["vatandas", "koordinator", "admin"]);

  return (
    <div className="min-h-screen bg-gray-50 pb-16 sm:pb-0">
      <TopBar />
      <main className="mx-auto max-w-7xl">{children}</main>
      <BottomNav />
      <NeedRequestModal />
      <OfferHelpModal />
      <IncidentDetailModal />
    </div>
  );
}
