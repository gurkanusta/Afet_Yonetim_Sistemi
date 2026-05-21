"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ClipboardEvent,
} from "react";
import { cn } from "@/utils/classNames";

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (val: string) => void;
  error?: string;
  disabled?: boolean;
}

/**
 * 6 haneli OTP girişi. Klavye, yapıştırma ve mobil sayısal klavye desteği.
 */
export function OtpInput({
  length = 6,
  value,
  onChange,
  error,
  disabled,
}: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const [chars, setChars] = useState<string[]>(Array(length).fill(""));

  useEffect(() => {
    const arr = value.padEnd(length, "").slice(0, length).split("");
    setChars(arr);
  }, [value, length]);

  const updateChars = (next: string[]) => {
    setChars(next);
    onChange(next.join("").trim());
  };

  const handleChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = [...chars];
    next[i] = digit;
    updateChars(next);
    if (digit && i < length - 1) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !chars[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    const next = Array(length).fill("");
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    updateChars(next);
    refs.current[Math.min(pasted.length, length - 1)]?.focus();
  };

  return (
    <div>
      <div className="flex justify-center gap-2" onPaste={handlePaste}>
        {Array.from({ length }).map((_, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            disabled={disabled}
            aria-label={`OTP rakam ${i + 1}`}
            value={chars[i] ?? ""}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKey(i, e)}
            className={cn(
              "h-14 w-12 rounded-xl border bg-white/90 backdrop-blur-sm text-center text-2xl font-extrabold text-slate-800 transition-all duration-300 shadow-sm",
              "focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 focus:shadow-glow",
              error ? "border-red-400 focus:ring-red-400/10 text-red-600" : "border-slate-200 hover:border-slate-300",
            )}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-urgency-red">
          {error}
        </p>
      )}
    </div>
  );
}
