"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { MdPerson, MdPhone, MdLocationOn, MdLogout } from "react-icons/md";
import toast from "react-hot-toast";

import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { useIncidents } from "@/hooks/useIncidents";
import { useIncidentsStore } from "@/stores/incidentsStore";
import { authService } from "@/services/authService";
import { formatDateTime } from "@/utils/formatDate";
import {
  NEED_CATEGORY_LABELS,
  OFFER_CATEGORY_LABELS,
  ROLE_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
} from "@/utils/constants";

export default function ProfilePage() {
  const router = useRouter();
  const { user, clear } = useAuth();
  useIncidents();
  const items = useIncidentsStore((s) => s.items);

  // Demo amaçlı: kullanıcının kendi ihbarları/teklifleri (mock'ta tüm reporter
  // "Demo Vatandaş" değil; "u-demo" id'sine sahip olanlar kullanıcıya aittir).
  const mine = useMemo(
    () => items.filter((i) => i.reporter.id === (user?.id ?? "u-demo")),
    [items, user?.id],
  );
  const needs = mine.filter((m) => m.type === "ihtiyac");
  const offers = mine.filter((m) => m.type === "yardim");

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

  return (
    <div className="space-y-4 px-3 py-4 sm:px-4">
      <Card title="Profil Bilgileri">
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <Field icon={<MdPerson />} label="Ad Soyad" value={user.fullName} />
          <Field icon={<MdPhone />} label="Telefon" value={user.phone} />
          <Field
            icon={<MdLocationOn />}
            label="Mahalle / Bölge"
            value={user.neighborhood}
          />
          <Field
            icon={<span className="text-xs">🛡</span>}
            label="Rol"
            value={ROLE_LABELS[user.role]}
          />
        </dl>
        <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Güvenilirlik Skoru</p>
              <p className="text-xs text-gray-500">
                Doğrulanmış ihbarlar skoru artırır, sahte ihbarlar düşürür.
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-brand-700">
                {user.trustScore}
                <span className="text-base text-gray-400">/100</span>
              </p>
            </div>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full bg-brand-600"
              style={{ width: `${user.trustScore}%` }}
            />
          </div>
        </div>
      </Card>

      <Card title={`Benim İhbarlarım (${needs.length})`}>
        {needs.length === 0 ? (
          <EmptyState
            title="Henüz bir ihbarınız yok"
            description="Acil durumda 'İhtiyacım Var' butonu ile bildirim oluşturabilirsiniz."
          />
        ) : (
          <ul className="divide-y divide-gray-100">
            {needs.map((n) => (
              <li key={n.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="font-medium text-gray-900">
                    {NEED_CATEGORY_LABELS[
                      n.category as keyof typeof NEED_CATEGORY_LABELS
                    ] ?? n.category}{" "}
                    • {URGENCY_LABELS[n.urgency]}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateTime(n.createdAt)}
                  </p>
                </div>
                <Badge tone={n.status === "dogrulandi" ? "blue" : "gray"}>
                  {STATUS_LABELS[n.status]}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title={`Yardım Tekliflerim (${offers.length})`}>
        {offers.length === 0 ? (
          <EmptyState
            title="Henüz bir yardım teklifiniz yok"
            description="Destek olabileceğiniz alanları 'Yardım Sun' ile paylaşın."
          />
        ) : (
          <ul className="divide-y divide-gray-100">
            {offers.map((n) => (
              <li key={n.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="font-medium text-gray-900">
                    {OFFER_CATEGORY_LABELS[
                      n.category as keyof typeof OFFER_CATEGORY_LABELS
                    ] ?? n.category}{" "}
                    • {n.helpersCount ?? 1} kişi
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateTime(n.createdAt)}
                  </p>
                </div>
                <Badge tone={n.status === "kapali" ? "gray" : "green"}>
                  {STATUS_LABELS[n.status]}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="pb-6">
        <Button
          variant="ghost"
          fullWidth
          leftIcon={<MdLogout />}
          onClick={onLogout}
        >
          Çıkış Yap
        </Button>
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
      <span className="mt-0.5 text-lg text-brand-700">{icon}</span>
      <div>
        <dt className="text-xs text-gray-500">{label}</dt>
        <dd className="text-sm font-medium text-gray-900">{value}</dd>
      </div>
    </div>
  );
}
