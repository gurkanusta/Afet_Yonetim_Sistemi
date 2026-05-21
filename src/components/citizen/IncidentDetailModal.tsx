"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { MdMessage, MdClose, MdPhone } from "react-icons/md";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { Textarea } from "@/components/common/Textarea";
import { useUiStore } from "@/stores/uiStore";
import { useIncidentsStore } from "@/stores/incidentsStore";
import { useAuth } from "@/hooks/useAuth";
import { request } from "@/services/apiClient";
import { cn } from "@/utils/classNames";
import {
  NEED_CATEGORY_LABELS,
  OFFER_CATEGORY_LABELS,
  URGENCY_LABELS,
  STATUS_LABELS,
} from "@/utils/constants";
import { formatDateTime } from "@/utils/formatDate";
import type { Incident } from "@/types/incident";

function categoryLabel(inc: Incident): string {
  if (inc.type === "ihtiyac") {
    return NEED_CATEGORY_LABELS[inc.category as keyof typeof NEED_CATEGORY_LABELS] ?? inc.category;
  }
  return OFFER_CATEGORY_LABELS[inc.category as keyof typeof OFFER_CATEGORY_LABELS] ?? inc.category;
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinLng * sinLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function IncidentDetailModal() {
  const open = useUiStore((s) => s.modal === "incidentDetail");
  const item = useUiStore((s) => s.selectedIncident);
  const close = useUiStore((s) => s.closeModal);
  const allItems = useIncidentsStore((s) => s.items);
  const { user } = useAuth();

  const [showMessageForm, setShowMessageForm] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);

  if (!item) return null;

  const related = allItems.filter((i) => {
    if (i.id === item.id) return false;
    const dist = haversineKm(item.location, i.location);
    if (dist > 10) return false;
    if (item.type === "ihtiyac") return i.type === "yardim";
    return i.type === "ihtiyac";
  });

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    setSending(true);
    try {
      await request({
        url: "/messages",
        method: "POST",
        body: {
          incidentId: item.id,
          text: messageText.trim(),
        },
      });
      toast.success("Mesajınız iletildi");
      setMessageText("");
      setShowMessageForm(false);
    } catch {
      toast.error("Mesaj gönderilemedi");
    } finally {
      setSending(false);
    }
  };

  const handleContact = () => {
    if (!item.reporter.phone) {
      toast("Telefon bilgisi yok", { icon: "ℹ️" });
      return;
    }
    const body = encodeURIComponent(
      `Merhaba ${item.reporter.name}, Afet Yönetim Sistemi üzerinden "${categoryLabel(item)}" bildiriminizle ilgili iletişime geçiyorum.`
    );
    window.open(`sms:${item.reporter.phone}?body=${body}`, "_blank");
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        close();
        setShowMessageForm(false);
      }}
      title={item.type === "ihtiyac" ? "İhtiyaç Detayı" : "Yardım Detayı"}
      size="lg"
    >
      <div className="space-y-5">
        {/* Başlık ve durum */}
        <div className="flex items-center justify-between">
          <Badge tone={item.type === "ihtiyac" ? "red" : "green"}>
            {item.type === "ihtiyac" ? "İhtiyaç Bildirimi" : "Yardım Teklifi"}
          </Badge>
          <div className="flex gap-2">
            <Badge tone={item.urgency === "yuksek" ? "red" : item.urgency === "orta" ? "yellow" : "green"}>
              {URGENCY_LABELS[item.urgency]}
            </Badge>
            <Badge tone={item.status === "dogrulandi" ? "blue" : item.status === "kapali" ? "gray" : "red"}>
              {STATUS_LABELS[item.status]}
            </Badge>
          </div>
        </div>

        <h3 className="text-xl font-extrabold tracking-tight text-slate-800 border-b border-slate-100 pb-2">
          {categoryLabel(item)}
        </h3>

        {/* Açıklama */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 shadow-glass-sm transition-all hover:bg-slate-50">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Açıklama</p>
          <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{item.description}</p>
        </div>

        {/* Bildirim Sahibi */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 shadow-glass-sm transition-all hover:bg-slate-50">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Bildirim Sahibi</p>
          <div className="mt-2 space-y-1.5">
            <p className="text-sm text-slate-800 font-semibold">{item.reporter.name}</p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Güvenilirlik Puanı:</span>
              <span
                className={cn(
                  "text-xs font-bold px-1.5 py-0.5 rounded-full",
                  item.reporter.trustScore >= 70
                    ? "bg-emerald-50 text-emerald-600"
                    : item.reporter.trustScore >= 40
                    ? "bg-amber-50 text-amber-600"
                    : "bg-rose-50 text-rose-600"
                )}
              >
                {item.reporter.trustScore}/100
              </span>
            </div>
            {item.reporter.phone && (
              <p className="text-xs text-slate-600 flex items-center gap-1">
                <span className="font-semibold text-slate-500">Telefon:</span> {item.reporter.phone}
              </p>
            )}
            <p className="text-xs text-slate-400 italic">
              Kaynak: {item.source === "birincil" ? "Birincil (kendi bildirimi)" : "Dolaylı (üçüncü kişi bildirimi)"}
            </p>
          </div>
        </div>

        {/* Konum ve Zaman */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 shadow-glass-sm transition-all hover:bg-slate-50">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Konum</p>
            <p className="text-sm text-slate-700 mt-2 font-mono font-medium">
              {item.location.lat.toFixed(5)}, {item.location.lng.toFixed(5)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 shadow-glass-sm transition-all hover:bg-slate-50">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Bildirim Zamanı</p>
            <p className="text-sm text-slate-700 mt-2 font-medium">{formatDateTime(item.createdAt)}</p>
          </div>
        </div>

        {item.helpersCount && (
          <div className="rounded-2xl border border-emerald-100/50 bg-emerald-50/40 p-4 shadow-glass-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Yardım Kapasitesi</p>
            <p className="text-lg text-emerald-700 mt-1 font-bold">{item.helpersCount} kişi</p>
          </div>
        )}

        {/* İlişkili kayıtlar */}
        {related.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {item.type === "ihtiyac" ? "Yakındaki Yardım Teklifleri" : "Yakındaki İhtiyaçlar"}
            </p>
            <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
              {related.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white/60 p-3 text-sm shadow-glass-sm transition-all hover:bg-white/95 hover:translate-x-0.5"
                >
                  <Badge tone={r.type === "ihtiyac" ? "red" : "green"}>{r.type === "ihtiyac" ? "İhtiyaç" : "Yardım"}</Badge>
                  <span className="flex-1 font-semibold text-slate-700">{categoryLabel(r)}</span>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50/60 px-2 py-0.5 rounded-full">
                    {haversineKm(item.location, r.location).toFixed(1)} km
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Aksiyon butonları */}
        {item.type === "ihtiyac" && (
          <div className="flex gap-3 pt-2">
            {!showMessageForm ? (
              <>
                <Button
                  variant="primary"
                  leftIcon={<MdMessage className="text-lg" />}
                  fullWidth
                  onClick={() => setShowMessageForm(true)}
                >
                  Mesaj Gönder
                </Button>
                <Button
                  variant="outline"
                  leftIcon={<MdPhone className="text-lg" />}
                  onClick={handleContact}
                >
                  Ara / SMS
                </Button>
              </>
            ) : (
              <div className="w-full space-y-3 border border-slate-100 bg-slate-50/50 p-4 rounded-2xl animate-fade-in-up">
                <Textarea
                  label="Mesajınız"
                  placeholder="Yardım teklifinizi kısaca açıklayın..."
                  value={messageText}
                  maxChars={500}
                  onChange={(e) => setMessageText(e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    loading={sending}
                    onClick={handleSendMessage}
                    disabled={!messageText.trim()}
                  >
                    Gönder
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setShowMessageForm(false);
                      setMessageText("");
                    }}
                  >
                    <MdClose className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
