"use client";

import { UserManagementTable } from "@/components/admin/UserManagementTable";

export default function AdminUsersPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <header>
        <h1 className="text-xl font-bold text-gray-900">Kullanıcı Yönetimi</h1>
        <p className="text-sm text-gray-600">
          Güvenilirlik skorunu, şüpheli aktiviteleri inceleyin; gerektiğinde kullanıcı
          ve IP engelleyin.
        </p>
      </header>
      <UserManagementTable />
    </div>
  );
}
