"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MdBlock, MdLockOpen, MdSearch } from "react-icons/md";

import { Input } from "@/components/common/Input";
import { Select } from "@/components/common/Select";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Checkbox } from "@/components/common/Checkbox";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Spinner } from "@/components/common/Spinner";
import { useDebounce } from "@/hooks/useDebounce";
import { userService } from "@/services/userService";
import { formatDateTime } from "@/utils/formatDate";
import { ROLE_LABELS } from "@/utils/constants";
import type { ManagedUser, UserFilter } from "@/types/user";

export function UserManagementTable() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<UserFilter>({});
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search, 300);
  const [confirm, setConfirm] = useState<{ id: string; action: "block" | "unblock" } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setUsers(await userService.list());
    } catch {
      /* toast */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (filter.role && u.role !== filter.role) return false;
      if (filter.minTrust !== undefined && u.trustScore < filter.minTrust) return false;
      if (filter.maxTrust !== undefined && u.trustScore > filter.maxTrust) return false;
      if (filter.onlySuspicious && u.flagsCount === 0) return false;
      if (debounced) {
        const q = debounced.toLowerCase();
        if (
          !u.fullName.toLowerCase().includes(q) &&
          !u.phone.toLowerCase().includes(q) &&
          !u.neighborhood.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [users, filter, debounced]);

  const performAction = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      const updated =
        confirm.action === "block"
          ? await userService.block(confirm.id)
          : await userService.unblock(confirm.id);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      toast.success(
        confirm.action === "block" ? "Kullanıcı engellendi" : "Engel kaldırıldı",
      );
      setConfirm(null);
    } catch {
      /* toast */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-4">
        <Input
          placeholder="Ad, telefon veya mahalle"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftAddon={<MdSearch />}
        />
        <Select
          value={filter.role ?? ""}
          onChange={(e) =>
            setFilter({
              ...filter,
              role: (e.target.value || undefined) as UserFilter["role"],
            })
          }
          options={[
            { value: "", label: "Tüm Roller" },
            ...Object.entries(ROLE_LABELS).map(([v, l]) => ({ value: v, label: l })),
          ]}
        />
        <Input
          type="number"
          placeholder="Min güven skoru"
          min={0}
          max={100}
          value={filter.minTrust ?? ""}
          onChange={(e) =>
            setFilter({
              ...filter,
              minTrust: e.target.value ? Number(e.target.value) : undefined,
            })
          }
        />
        <div className="flex items-end">
          <Checkbox
            label="Sadece şüpheli aktivite olanlar"
            checked={filter.onlySuspicious ?? false}
            onChange={(e) =>
              setFilter({ ...filter, onlySuspicious: e.target.checked })
            }
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner size="lg" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Ad Soyad</th>
                  <th className="px-4 py-3">Telefon</th>
                  <th className="px-4 py-3">Bölge</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Güvenilirlik</th>
                  <th className="px-4 py-3">Şüpheli</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Son Aktiflik</th>
                  <th className="px-4 py-3">Durum</th>
                  <th className="px-4 py-3 text-right">Aksiyon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{u.fullName}</td>
                    <td className="px-4 py-3 text-gray-700">{u.phone}</td>
                    <td className="px-4 py-3 text-gray-700">{u.neighborhood}</td>
                    <td className="px-4 py-3">
                      <Badge tone={u.role === "admin" ? "blue" : u.role === "koordinator" ? "yellow" : "gray"}>
                        {ROLE_LABELS[u.role]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">{u.trustScore}/100</td>
                    <td className="px-4 py-3">
                      {u.flagsCount > 0 ? (
                        <Badge tone="red">{u.flagsCount} işaret</Badge>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">
                      {u.ipAddress ?? "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-700">
                      {formatDateTime(u.lastActiveAt)}
                    </td>
                    <td className="px-4 py-3">
                      {u.blocked ? (
                        <Badge tone="red">Engelli</Badge>
                      ) : (
                        <Badge tone="green">Aktif</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.blocked ? (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<MdLockOpen />}
                          onClick={() => setConfirm({ id: u.id, action: "unblock" })}
                        >
                          Engeli Kaldır
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="danger"
                          leftIcon={<MdBlock />}
                          onClick={() => setConfirm({ id: u.id, action: "block" })}
                        >
                          Engelle
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={performAction}
        title={confirm?.action === "block" ? "Kullanıcıyı Engelle" : "Engeli Kaldır"}
        description={
          confirm?.action === "block"
            ? "Bu kullanıcı sistemde işlem yapamayacak ve IP adresi kara listeye eklenecek."
            : "Kullanıcı yeniden sisteme erişebilecek ve bildirim oluşturabilecek."
        }
        danger={confirm?.action === "block"}
        loading={busy}
      />
    </div>
  );
}
