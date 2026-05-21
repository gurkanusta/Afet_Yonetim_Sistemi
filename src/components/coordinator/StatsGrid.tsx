"use client";

import { useMemo } from "react";
import { MdReportProblem, MdHourglassEmpty, MdCheckCircle, MdVerified } from "react-icons/md";
import { StatCard } from "@/components/common/StatCard";
import { useIncidentsStore } from "@/stores/incidentsStore";

export function StatsGrid() {
  const items = useIncidentsStore((s) => s.items);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((i) => i.status === "acik").length;
    const resolved = items.filter((i) => i.status === "kapali").length;
    const verified = items.filter((i) => i.status === "dogrulandi").length;
    const trusted =
      items.length === 0
        ? 0
        : Math.round(
            (items.filter((i) => i.reporter.trustScore >= 60).length / items.length) *
              100,
          );
    return { total, pending, resolved, verified, trusted };
  }, [items]);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Toplam İhbar"
        value={stats.total}
        tone="blue"
        icon={<MdReportProblem />}
      />
      <StatCard
        label="Bekleyen"
        value={stats.pending}
        tone="yellow"
        icon={<MdHourglassEmpty />}
        hint="Henüz doğrulanmamış veya kapatılmamış"
      />
      <StatCard
        label="Çözülmüş"
        value={stats.resolved}
        tone="green"
        icon={<MdCheckCircle />}
      />
      <StatCard
        label="Güvenilir Kaynak Oranı"
        value={`%${stats.trusted}`}
        tone="default"
        icon={<MdVerified />}
        hint="Güvenilirlik skoru 60+ kullanıcılar"
      />
    </div>
  );
}
