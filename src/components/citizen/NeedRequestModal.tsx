"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Select } from "@/components/common/Select";
import { Textarea } from "@/components/common/Textarea";
import { useUiStore } from "@/stores/uiStore";
import { useIncidentsStore } from "@/stores/incidentsStore";
import { useGeolocation } from "@/hooks/useGeolocation";
import { needSchema, type NeedInput } from "@/lib/zodSchemas";
import { incidentService } from "@/services/incidentService";
import { NEED_CATEGORY_LABELS, URGENCY_LABELS } from "@/utils/constants";
import type { GeoPoint } from "@/types/incident";

const LocationPicker = dynamic(() => import("@/components/map/LocationPicker"), {
  ssr: false,
});

const DEFAULT_CENTER: GeoPoint = {
  lat: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT ?? 39.0),
  lng: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG ?? 35.0),
};

export function NeedRequestModal() {
  const open = useUiStore((s) => s.modal === "need");
  const close = useUiStore((s) => s.closeModal);
  const upsert = useIncidentsStore((s) => s.upsert);
  const { coords } = useGeolocation(DEFAULT_CENTER);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<NeedInput>({
    resolver: zodResolver(needSchema),
    defaultValues: {
      category: "su",
      urgency: "yuksek",
      description: "",
      location: DEFAULT_CENTER,
    },
  });

  // Konum izni alındığında varsayılan konumu güncelle.
  useEffect(() => {
    if (coords) setValue("location", coords);
  }, [coords, setValue]);

  // Modal her açıldığında temiz form göster.
  useEffect(() => {
    if (open) {
      reset({
        category: "su",
        urgency: "yuksek",
        description: "",
        location: coords ?? DEFAULT_CENTER,
      });
    }
  }, [open, reset, coords]);

  const description = watch("description") ?? "";

  const onSubmit = async (values: NeedInput) => {
    try {
      const created = await incidentService.createNeed(values);
      upsert(created);
      toast.success("Bildiriminiz sisteme alındı");
      close();
    } catch {
      /* apiClient zaten toast atıyor */
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="İhtiyacım Var"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={close} type="button">
            Vazgeç
          </Button>
          <Button
            type="submit"
            form="need-form"
            variant="danger"
            loading={isSubmitting}
          >
            Bildiri Gönder
          </Button>
        </>
      }
    >
      <form id="need-form" className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Select
          label="İhtiyaç Kategorisi"
          error={errors.category?.message}
          options={Object.entries(NEED_CATEGORY_LABELS).map(([v, l]) => ({
            value: v,
            label: l,
          }))}
          {...register("category")}
        />
        <Select
          label="Aciliyet"
          error={errors.urgency?.message}
          options={Object.entries(URGENCY_LABELS).map(([v, l]) => ({
            value: v,
            label: l,
          }))}
          {...register("urgency")}
        />
        <Textarea
          label="Kısa Açıklama"
          placeholder="Örn: 3 kişilik aile, içme suyu yok, bebek var."
          error={errors.description?.message}
          maxChars={300}
          value={description}
          {...register("description")}
        />
        <Controller
          control={control}
          name="location"
          render={({ field }) => (
            <LocationPicker value={field.value} onChange={field.onChange} />
          )}
        />
      </form>
    </Modal>
  );
}
