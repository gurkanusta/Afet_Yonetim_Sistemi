import { z } from "zod";
import { isValidTrMobile } from "@/utils/formatPhone";

// Tüm form şemaları burada toplanır — bir alan adı değişirse tek noktadan güncellenir.

export const phoneSchema = z
  .string()
  .min(1, "Telefon numarası zorunludur")
  .refine(isValidTrMobile, "Geçerli bir TR cep numarası girin (5XX XXX XX XX)");

export const smsLoginSchema = z.object({
  phone: phoneSchema,
});
export type SmsLoginInput = z.infer<typeof smsLoginSchema>;

export const otpSchema = z.object({
  code: z
    .string()
    .length(6, "OTP kodu 6 haneli olmalıdır")
    .regex(/^\d{6}$/, "Sadece rakam girin"),
});
export type OtpInput = z.infer<typeof otpSchema>;

export const registerSchema = z.object({
  fullName: z
    .string()
    .min(2, "Ad Soyad en az 2 karakter olmalı")
    .max(80, "Ad Soyad çok uzun"),
  phone: phoneSchema,
  neighborhood: z.string().min(1, "Mahalle seçiniz"),
  identityType: z.enum(["vatandas", "muhtar", "afad_stk"], {
    errorMap: () => ({ message: "Kimlik türünü seçiniz" }),
  }),
  kvkkAccepted: z.literal(true, {
    errorMap: () => ({ message: "Şartları kabul etmelisiniz" }),
  }),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const needSchema = z.object({
  category: z.enum(["su", "gida", "tibbi", "barinma", "diger"]),
  urgency: z.enum(["dusuk", "orta", "yuksek"]),
  description: z
    .string()
    .min(5, "En az 5 karakter giriniz")
    .max(300, "En fazla 300 karakter"),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});
export type NeedInput = z.infer<typeof needSchema>;

export const offerSchema = z.object({
  category: z.enum(["gida_dagitim", "su_tasima", "insaat", "ulasim", "diger"]),
  helpersCount: z
    .number()
    .min(1, "En az 1 kişi olmalı")
    .max(500, "Çok yüksek değer"),
  description: z
    .string()
    .min(5, "En az 5 karakter giriniz")
    .max(300, "En fazla 300 karakter"),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});
export type OfferInput = z.infer<typeof offerSchema>;
