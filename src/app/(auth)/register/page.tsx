"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { Input } from "@/components/common/Input";
import { Select } from "@/components/common/Select";
import { Button } from "@/components/common/Button";
import { Checkbox } from "@/components/common/Checkbox";
import { authService } from "@/services/authService";
import { registerSchema, type RegisterInput } from "@/lib/zodSchemas";
import { formatPhoneDisplay, normalizePhoneDigits } from "@/utils/formatPhone";
import { storage } from "@/utils/storage";
import { STORAGE_KEYS } from "@/utils/constants";
import { PROVINCES, getDistricts } from "@/data/turkeyGeodata";
import type { RegisterPayload } from "@/types/auth";

const IDENTITY_OPTIONS = [
  { value: "vatandas", label: "Vatandaş" },
  { value: "muhtar", label: "Muhtar / Saha Koordinatörü (doğrulama gerekir)" },
  { value: "afad_stk", label: "AFAD / STK Temsilcisi (kurum e-postası gerekir)" },
];

const PROVINCE_OPTIONS = PROVINCES.map((p) => ({ value: p.name, label: p.name }));

export default function RegisterPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState("");
  const districtOptions = selectedProvince
    ? getDistricts(selectedProvince).map((d) => ({ value: d, label: d }))
    : [];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      neighborhood: "",
      identityType: "vatandas",
      kvkkAccepted: false as unknown as true,
    },
  });

  const phoneValue = watch("phone");
  const { onChange: rhfPhoneOnChange, ...phoneRest } = register("phone");

  const onSubmit = async (values: RegisterInput) => {
    setSubmitting(true);
    try {
      const phoneE164 = `+90${normalizePhoneDigits(values.phone)}`;
      // Önce SMS OTP gönder, kayıt verisini sakla, OTP sayfasına yönlendir
      await authService.requestSmsOtp({ phone: phoneE164 });
      const pending: RegisterPayload = {
        ...values,
        phone: phoneE164,
      };
      storage.set("afet.pendingRegister", pending);
      storage.set(STORAGE_KEYS.PENDING_PHONE, phoneE164);
      toast.success("Doğrulama kodu gönderildi");
      router.push("/otp?register=1");
    } catch {
      /* apiClient toast'ı gösteriyor */
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900">Kayıt Ol</h2>
        <p className="mt-1 text-sm text-gray-600">
          Bilgileriniz kriz koordinasyonu için kullanılır.
        </p>
      </div>

      <Input
        label="Ad Soyad"
        autoComplete="name"
        placeholder="Adınız Soyadınız"
        error={errors.fullName?.message}
        {...register("fullName")}
      />

      <Input
        label="Telefon Numarası"
        placeholder="5XX XXX XX XX"
        inputMode="numeric"
        autoComplete="tel-national"
        leftAddon="+90"
        error={errors.phone?.message}
        value={formatPhoneDisplay(phoneValue ?? "")}
        onChange={(e) => {
          setValue("phone", e.target.value, { shouldValidate: true });
          rhfPhoneOnChange(e);
        }}
        {...phoneRest}
      />

      <Select
        label="İl"
        placeholder="İl seçin"
        options={PROVINCE_OPTIONS}
        value={selectedProvince}
        onChange={(e) => {
          setSelectedProvince(e.target.value);
          setValue("neighborhood", "", { shouldValidate: true });
        }}
      />

      <Select
        label="İlçe"
        placeholder={selectedProvince ? "İlçe seçin" : "Önce il seçin"}
        error={errors.neighborhood?.message}
        options={districtOptions}
        value={watch("neighborhood")?.includes(" - ") ? watch("neighborhood").split(" - ")[1] : ""}
        onChange={(e) => {
          const district = e.target.value;
          if (district && selectedProvince) {
            setValue("neighborhood", `${selectedProvince} - ${district}`, { shouldValidate: true });
          }
        }}
      />

      <Select
        label="Kimlik Türü"
        error={errors.identityType?.message}
        options={IDENTITY_OPTIONS}
        {...register("identityType")}
      />

      <Checkbox
        label={
          <span>
            <Link href="#" className="text-brand-700 hover:underline">
              KVKK aydınlatma metnini
            </Link>{" "}
            ve{" "}
            <Link href="#" className="text-brand-700 hover:underline">
              kullanım şartlarını
            </Link>{" "}
            okudum, kabul ediyorum.
          </span>
        }
        error={errors.kvkkAccepted?.message}
        {...register("kvkkAccepted")}
      />

      <Button type="submit" fullWidth size="lg" loading={submitting}>
        Kayıt Ol
      </Button>

      <p className="text-center text-sm text-gray-600">
        Zaten hesabınız var mı?{" "}
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Giriş Yapın
        </Link>
      </p>
    </form>
  );
}
