"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/common/Button";
import { OtpInput } from "@/components/auth/OtpInput";
import { authService } from "@/services/authService";
import { useAuth } from "@/hooks/useAuth";
import { storage } from "@/utils/storage";
import { OTP_EXPIRY_SECONDS, OTP_RESEND_SECONDS, STORAGE_KEYS } from "@/utils/constants";
import { toPretty } from "@/utils/formatPhone";
import type { RegisterPayload } from "@/types/auth";

export default function OtpPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [resendIn, setResendIn] = useState(OTP_RESEND_SECONDS);
  const [expiresIn, setExpiresIn] = useState(OTP_EXPIRY_SECONDS);
  const [phone, setPhone] = useState<string>("");

  useEffect(() => {
    const p = storage.get<string>(STORAGE_KEYS.PENDING_PHONE, "");
    if (!p) {
      router.replace("/login");
      return;
    }
    setPhone(p);
  }, [router]);

  // Geri sayım sayaçları (yeniden gönder + toplam geçerlilik).
  useEffect(() => {
    const t = setInterval(() => {
      setResendIn((s) => (s > 0 ? s - 1 : 0));
      setExpiresIn((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const onVerify = async () => {
    if (code.length !== 6) {
      setError("6 haneli OTP girin");
      return;
    }
    setError(undefined);
    setSubmitting(true);
    try {
      const res = await authService.verifySmsOtp({ phone, code });
      // Zustand persist async yazdığı için localStorage'a hemen yaz,
      // yoksa dashboard sayfası stale veri okuyup login'e atıyor.
      window.localStorage.setItem(
        STORAGE_KEYS.AUTH,
        JSON.stringify({ state: { user: res.user, token: res.token }, version: 0 }),
      );
      setSession(res.user, res.token);
      storage.remove(STORAGE_KEYS.PENDING_PHONE);

      // Kayıt akışından geliyorsa önce register'ı tamamla
      const pendingRegister = storage.get<RegisterPayload | null>(
        "afet.pendingRegister",
        null,
      );
      if (pendingRegister) {
        try {
          const regRes = await authService.register(pendingRegister);
          setSession(regRes.user, regRes.token);
          storage.remove("afet.pendingRegister");
          toast.success("Kayıt başarılı! Hoş geldiniz.");
          const role = regRes.user.role;
          if (role === "admin") window.location.href = "/admin/dashboard";
          else if (role === "koordinator") window.location.href = "/coordinator/dashboard";
          else window.location.href = "/dashboard";
          return;
        } catch {
          // register başarısız olursa normal giriş yap
        }
      }

      toast.success("Giriş başarılı");
      const role = res.user.role;
      if (role === "admin") window.location.href = "/admin/dashboard";
      else if (role === "koordinator") window.location.href = "/coordinator/dashboard";
      else window.location.href = "/dashboard";
    } catch (e) {
      const msg = (e as { message?: string })?.message ?? "Doğrulama başarısız";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    try {
      await authService.requestSmsOtp({ phone });
      toast.success("Kod tekrar gönderildi");
      setResendIn(OTP_RESEND_SECONDS);
      setExpiresIn(OTP_EXPIRY_SECONDS);
    } catch {
      /* toast apiClient'ta */
    }
  };

  const mm = String(Math.floor(expiresIn / 60)).padStart(2, "0");
  const ss = String(expiresIn % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900">Telefon Doğrulama</h2>
        <p className="mt-1 text-sm text-gray-600">
          {phone ? toPretty(phone.replace("+90", "")) : ""} numarasına gönderilen 6
          haneli kodu girin.
        </p>
        <p className="mt-2 text-xs text-gray-500">
          Mock modda kod: <span className="font-mono font-semibold">123456</span>
        </p>
      </div>

      <OtpInput value={code} onChange={setCode} error={error} disabled={submitting} />

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>
          Kalan süre:{" "}
          <span className={expiresIn < 30 ? "text-urgency-red" : ""}>
            {mm}:{ss}
          </span>
        </span>
        <button
          type="button"
          onClick={onResend}
          disabled={resendIn > 0}
          className="font-medium text-brand-700 disabled:text-gray-400"
        >
          {resendIn > 0 ? `Tekrar gönder (${resendIn}s)` : "Tekrar gönder"}
        </button>
      </div>

      <Button fullWidth size="lg" loading={submitting} onClick={onVerify}>
        Doğrula ve Giriş Yap
      </Button>

      <button
        type="button"
        onClick={() => router.replace("/login")}
        className="block w-full text-center text-sm text-gray-600 hover:underline"
      >
        Telefon numarasını değiştir
      </button>
    </div>
  );
}
