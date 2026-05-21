"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { authService } from "@/services/authService";
import { smsLoginSchema, type SmsLoginInput } from "@/lib/zodSchemas";
import { formatPhoneDisplay, normalizePhoneDigits } from "@/utils/formatPhone";
import { storage } from "@/utils/storage";
import { STORAGE_KEYS } from "@/utils/constants";

export function SmsLoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SmsLoginInput>({
    resolver: zodResolver(smsLoginSchema),
    defaultValues: { phone: "" },
  });

  const phoneValue = watch("phone");
  const { onChange: rhfOnChange, ...phoneRest } = register("phone");

  const onSubmit = async (values: SmsLoginInput) => {
    setSubmitting(true);
    try {
      const phoneE164 = `+90${normalizePhoneDigits(values.phone)}`;
      await authService.requestSmsOtp({ phone: phoneE164 });
      storage.set(STORAGE_KEYS.PENDING_PHONE, phoneE164);
      toast.success("OTP gönderildi");
      router.push("/otp");
    } catch {
      // apiClient toast'ı zaten gösteriyor.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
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
          rhfOnChange(e);
        }}
        {...phoneRest}
      />
      <Button type="submit" fullWidth size="lg" loading={submitting}>
        SMS Kodu Gönder
      </Button>
    </form>
  );
}
