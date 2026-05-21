"use client";

import Link from "next/link";
import { EDevletButton } from "@/components/auth/EDevletButton";
import { SmsLoginForm } from "@/components/auth/SmsLoginForm";

export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900">Giriş Yap</h2>
        <p className="mt-1 text-sm text-gray-600">
          E-Devlet veya SMS doğrulama ile hesabınıza erişin.
        </p>
      </div>

      <EDevletButton />

      <div className="flex items-center gap-3 text-xs uppercase text-gray-400">
        <span className="h-px flex-1 bg-gray-200" />
        veya
        <span className="h-px flex-1 bg-gray-200" />
      </div>

      <SmsLoginForm />

      <p className="text-center text-sm text-gray-600">
        Hesabınız yok mu?{" "}
        <Link href="/register" className="font-medium text-brand-700 hover:underline">
          Kayıt Olun
        </Link>
      </p>
    </div>
  );
}
