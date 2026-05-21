"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Select } from "@/components/common/Select";
import { Button } from "@/components/common/Button";
import { Checkbox } from "@/components/common/Checkbox";
import { Spinner } from "@/components/common/Spinner";
import { settingsService } from "@/services/settingsService";
import type { SystemSettings } from "@/types/report";

const PROVIDER_OPTIONS = [
  { value: "generic", label: "Genel (Çoklu sağlayıcı)" },
  { value: "turkcell", label: "Turkcell" },
  { value: "vodafone", label: "Vodafone" },
  { value: "turk_telekom", label: "Türk Telekom" },
];

export function SettingsPanel() {
  const [data, setData] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsService
      .get()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  const onSave = async () => {
    setSaving(true);
    try {
      await settingsService.update(data);
      toast.success("Ayarlar kaydedildi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card title="Güvenilirlik Skoru Eşikleri">
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Minimum görünür skor"
            hint="Bu skorun altındaki ihbarlar haritada gösterilmez."
            type="number"
            min={0}
            max={100}
            value={data.trustScoreMinVisible}
            onChange={(e) =>
              setData({ ...data, trustScoreMinVisible: Number(e.target.value) })
            }
          />
          <Input
            label="Doğrulama puan artışı"
            type="number"
            min={1}
            max={50}
            value={data.trustScoreVerifyBoost}
            onChange={(e) =>
              setData({ ...data, trustScoreVerifyBoost: Number(e.target.value) })
            }
          />
          <Input
            label="Sahte ihbar puan düşüşü"
            type="number"
            min={1}
            max={100}
            value={data.trustScoreFakePenalty}
            onChange={(e) =>
              setData({ ...data, trustScoreFakePenalty: Number(e.target.value) })
            }
          />
        </div>
      </Card>

      <Card title="GPS Doğrulama">
        <Input
          label="Tolerans (km)"
          hint="Bildirim konumu ile kullanıcı GPS'i arasındaki kabul edilebilir mesafe."
          type="number"
          min={0}
          max={500}
          value={data.gpsToleranceKm}
          onChange={(e) =>
            setData({ ...data, gpsToleranceKm: Number(e.target.value) })
          }
        />
      </Card>

      <Card title="SMS ve E-Devlet Yapılandırması">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="SMS Sağlayıcı"
            options={PROVIDER_OPTIONS}
            value={data.smsProvider}
            onChange={(e) =>
              setData({
                ...data,
                smsProvider: e.target.value as SystemSettings["smsProvider"],
              })
            }
          />
          <div className="flex items-end">
            <Checkbox
              label="E-Devlet ile giriş aktif"
              checked={data.edevletEnabled}
              onChange={(e) =>
                setData({ ...data, edevletEnabled: e.target.checked })
              }
            />
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onSave} loading={saving} size="lg">
          Ayarları Kaydet
        </Button>
      </div>
    </div>
  );
}
