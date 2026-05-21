"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Select } from "@/components/common/Select";
import { Input } from "@/components/common/Input";
import { Textarea } from "@/components/common/Textarea";
import { useUiStore } from "@/stores/uiStore";
import { useIncidentsStore } from "@/stores/incidentsStore";
import { useGeolocation } from "@/hooks/useGeolocation";
import { offerSchema, type OfferInput } from "@/lib/zodSchemas";
import { incidentService } from "@/services/incidentService";
import { OFFER_CATEGORY_LABELS } from "@/utils/constants";
import type { GeoPoint } from "@/types/incident";

const LocationPicker = dynamic(() => import("@/components/map/LocationPicker"), {
  ssr: false,
});

const DEFAULT_CENTER: GeoPoint = {
  lat: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT ?? 39.0),
  lng: Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG ?? 35.0),
};

export function OfferHelpModal() {
  const open = useUiStore((s) => s.modal === "offer");
  const close = useUiStore((s) => s.closeModal);
  const upsert = useIncidentsStore((s) => s.upsert);
  const { coords } = useGeolocation(DEFAULT_CENTER);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OfferInput>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      category: "gida_dagitim",
      helpersCount: 1,
      description: "",
      location: DEFAULT_CENTER,
    },
  });

  useEffect(() => {
    if (coords) setValue("location", coords);
  }, [coords, setValue]);

  useEffect(() => {
    if (open) {
      reset({
        category: "gida_dagitim",
        helpersCount: 1,
        description: "",
        location: coords ?? DEFAULT_CENTER,
      });
    }
  }, [open, reset, coords]);

  const description = watch("description") ?? "";

  const onSubmit = async (values: OfferInput) => {
    try {
      const created = await incidentService.createOffer(values);
      upsert(created);
      toast.success("Yardım teklifiniz yayında");
      close();
    } catch {
      /* toast apiClient */
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Yardım Sağlayabilirim"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={close} type="button">
            Vazgeç
          </Button>
          <Button type="submit" form="offer-form" loading={isSubmitting}>
            Teklifi Gönder
          </Button>
        </>
      }
    >
      <form id="offer-form" className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Select
          label="Yardım Türü"
          error={errors.category?.message}
          options={Object.entries(OFFER_CATEGORY_LABELS).map(([v, l]) => ({
            value: v,
            label: l,
          }))}
          {...register("category")}
        />
        <Input
          label="Kaç kişi ile yardım sağlanabilir?"
          type="number"
          min={1}
          max={500}
          error={errors.helpersCount?.message}
          {...register("helpersCount", { valueAsNumber: true })}
        />
        <Textarea
          label="Açıklama"
          placeholder="Örn: 5 kişilik ekip, 1 araç, gıda paketleri hazır."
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
