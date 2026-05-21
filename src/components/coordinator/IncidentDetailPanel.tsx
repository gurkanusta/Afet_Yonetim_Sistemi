"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { MdCheck, MdClose, MdPhone, MdBlock } from "react-icons/md";

import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { useIncidentsStore } from "@/stores/incidentsStore";
import { incidentService } from "@/services/incidentService";
import {
  NEED_CATEGORY_LABELS,
  OFFER_CATEGORY_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
} from "@/utils/constants";
import { formatDateTime } from "@/utils/formatDate";
import type { Incident } from "@/types/incident";

function categoryLabel(inc: Incident): string {
  if (inc.type === "ihtiyac") {
    return (
      NEED_CATEGORY_LABELS[inc.category as keyof typeof NEED_CATEGORY_LABELS] ??
      inc.category
    );
  }
  return (
    OFFER_CATEGORY_LABELS[inc.category as keyof typeof OFFER_CATEGORY_LABELS] ??
    inc.category
  );
}

export function IncidentDetailPanel() {
  const selectedId = useIncidentsStore((s) => s.selectedId);
  const item = useIncidentsStore((s) =>
    s.items.find((i) => i.id === s.selectedId),
  );
  const upsert = useIncidentsStore((s) => s.upsert);
  const select = useIncidentsStore((s) => s.select);
  const [busy, setBusy] = useState<string | null>(null);

  if (!selectedId || !item) {
    return (
      <aside className="hidden h-full w-full max-w-sm shrink-0 border-l border-gray-200 bg-white lg:block">
        <EmptyState
          title="Pin seçilmedi"
          description="Soldaki haritadan veya listeden bir ihbar seçin; detaylar ve aksiyonlar burada görünecek."
        />
      </aside>
    );
  }

  const act = async (kind: "verify" | "fake" | "close") => {
    setBusy(kind);
    try {
      const updated =
        kind === "verify"
          ? await incidentService.verify(item.id)
          : kind === "fake"
            ? await incidentService.markFake(item.id)
            : await incidentService.close(item.id);
      upsert(updated);
      toast.success(
        kind === "verify"
          ? "İhbar doğrulandı"
          : kind === "fake"
            ? "Sahte olarak işaretlendi"
            : "İhbar kapatıldı",
      );
    } catch {
      /* toast */
    } finally {
      setBusy(null);
    }
  };

  const onContact = () => {
    if (!item.reporter.phone) {
      toast("Telefon bilgisi yok", { icon: "ℹ️" });
      return;
    }
    // SMS şablonu — sms: linki mobilde direkt SMS uygulamasını açar.
    const body = encodeURIComponent(
      `Merhaba ${item.reporter.name}, Afet Yönetim Sistemi koordinatörüyüm. Bildiriminizle ilgili görüşmek istiyorum.`,
    );
    window.open(`sms:${item.reporter.phone}?body=${body}`, "_blank");
  };

  return (
    <aside className="hidden h-full w-full max-w-sm shrink-0 overflow-y-auto border-l border-gray-200 bg-white p-4 lg:block">
      <div className="flex items-center justify-between">
        <Badge tone={item.type === "ihtiyac" ? "red" : "green"}>
          {item.type === "ihtiyac" ? "İhtiyaç" : "Yardım"}
        </Badge>
        <button
          type="button"
          aria-label="Detayı kapat"
          className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
          onClick={() => select(null)}
        >
          <MdClose className="h-5 w-5" />
        </button>
      </div>
      <h2 className="mt-2 text-lg font-semibold text-gray-900">
        {categoryLabel(item)} • {URGENCY_LABELS[item.urgency]}
      </h2>
      <p className="mt-1 text-xs text-gray-500">
        Bildirim: {formatDateTime(item.createdAt)}
      </p>

      <div className="mt-4 space-y-2 rounded-lg bg-gray-50 p-3 text-sm">
        <Row label="Açıklama" value={item.description} />
        <Row label="Konum" value={`${item.location.lat.toFixed(5)}, ${item.location.lng.toFixed(5)}`} />
        <Row label="Kaynak" value={item.source === "birincil" ? "Birincil (kendi bildirimi)" : "Dolaylı (üçüncü kişi)"} />
        <Row
          label="İhbar Sahibi"
          value={`${item.reporter.name} • Güvenilirlik ${item.reporter.trustScore}/100`}
        />
        <Row label="Durum" value={STATUS_LABELS[item.status]} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          variant="primary"
          leftIcon={<MdCheck />}
          loading={busy === "verify"}
          onClick={() => act("verify")}
        >
          Doğrula
        </Button>
        <Button
          variant="danger"
          leftIcon={<MdBlock />}
          loading={busy === "fake"}
          onClick={() => act("fake")}
        >
          Sahte İhbar
        </Button>
        <Button
          variant="secondary"
          leftIcon={<MdClose />}
          loading={busy === "close"}
          onClick={() => act("close")}
        >
          İhbarı Kapat
        </Button>
        <Button variant="outline" leftIcon={<MdPhone />} onClick={onContact}>
          İletişime Geç
        </Button>
      </div>
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className="text-sm text-gray-900">{value}</p>
    </div>
  );
}
