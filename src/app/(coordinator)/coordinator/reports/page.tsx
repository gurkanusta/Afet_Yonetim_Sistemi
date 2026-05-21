"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { MdDownload } from "react-icons/md";

import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { Spinner } from "@/components/common/Spinner";
import { StatCard } from "@/components/common/StatCard";
import { reportService } from "@/services/reportService";
import type { ReportSummary } from "@/types/report";
import {
  NEED_CATEGORY_LABELS,
  OFFER_CATEGORY_LABELS,
  URGENCY_LABELS,
} from "@/utils/constants";

const PIE_COLORS = ["#DC2626", "#F59E0B", "#16A34A", "#2563EB", "#7C3AED"];

function labelize(raw: string): string {
  return (
    NEED_CATEGORY_LABELS[raw as keyof typeof NEED_CATEGORY_LABELS] ??
    OFFER_CATEGORY_LABELS[raw as keyof typeof OFFER_CATEGORY_LABELS] ??
    URGENCY_LABELS[raw as keyof typeof URGENCY_LABELS] ??
    raw
  );
}

export default function ReportsPage() {
  const [start, setStart] = useState(
    new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10),
  );
  const [end, setEnd] = useState(new Date().toISOString().slice(0, 10));
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const s = await reportService.summary(
        new Date(start).toISOString(),
        new Date(end).toISOString(),
      );
      setSummary(s);
    } catch {
      /* toast */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExport = (kind: "csv" | "pdf") => {
    // Mock: gerçek dosya üretimi backend tarafında olacak.
    // Geliştirme aşamasında ne kapsadığı kullanıcıya gösterilir.
    toast.success(
      kind === "csv"
        ? "CSV dışa aktarımı başlatıldı (mock — konsola yazıldı)"
        : "PDF raporu üretiliyor (mock — konsola yazıldı)",
    );
    // eslint-disable-next-line no-console
    console.log("[REPORT EXPORT]", kind, summary);
  };

  const byCat = (summary?.byCategory ?? []).map((c) => ({
    ...c,
    label: labelize(c.label),
  }));
  const byUrg = (summary?.byUrgency ?? []).map((c) => ({
    ...c,
    label: labelize(c.label),
  }));

  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <header>
        <h1 className="text-xl font-bold text-gray-900">Raporlar</h1>
        <p className="text-sm text-gray-600">
          Tarih aralığı seçin, istatistik ve grafikleri görüntüleyin, dışa aktarın.
        </p>
      </header>

      <Card title="Tarih Aralığı">
        <div className="flex flex-col items-end gap-3 sm:flex-row">
          <Input
            type="date"
            label="Başlangıç"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
          <Input
            type="date"
            label="Bitiş"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
          <Button onClick={fetchSummary} loading={loading}>
            Raporu Yenile
          </Button>
          <Button
            variant="outline"
            leftIcon={<MdDownload />}
            onClick={() => handleExport("csv")}
          >
            CSV İndir
          </Button>
          <Button
            variant="outline"
            leftIcon={<MdDownload />}
            onClick={() => handleExport("pdf")}
          >
            PDF İndir
          </Button>
        </div>
      </Card>

      {loading && (
        <div className="flex justify-center py-6">
          <Spinner size="lg" />
        </div>
      )}

      {summary && !loading && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard label="Toplam İhbar" value={summary.total} tone="blue" />
            <StatCard
              label="Doğrulanma Oranı"
              value={`%${Math.round(summary.verifiedRatio * 100)}`}
              tone="green"
            />
            <StatCard
              label="Çözüm Oranı"
              value={`%${Math.round(summary.resolvedRatio * 100)}`}
              tone="yellow"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <Card title="Kategoriye Göre Dağılım">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byCat}>
                    <XAxis dataKey="label" fontSize={12} />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card title="Aciliyete Göre Dağılım">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byUrg}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label
                    >
                      {byUrg.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
