"use client";

import { SettingsPanel } from "@/components/admin/SettingsPanel";

export default function AdminSettingsPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <header>
        <h1 className="text-xl font-bold text-gray-900">Sistem Ayarları</h1>
        <p className="text-sm text-gray-600">
          Güvenilirlik eşikleri, GPS toleransı ve sağlayıcı yapılandırması.
        </p>
      </header>
      <SettingsPanel />
    </div>
  );
}
