"use client";

import type { ReactNode } from "react";
import { Sidebar } from "@/components/coordinator/Sidebar";
import { useRoleGuard } from "@/hooks/useRoleGuard";

export default function CoordinatorLayout({ children }: { children: ReactNode }) {
  useRoleGuard(["koordinator", "admin"]);
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}
