"use client";

import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/classNames";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  maxChars?: number;
  value?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, maxChars, className, value, id, ...rest },
  ref,
) {
  const textareaId = id ?? rest.name;
  const length = typeof value === "string" ? value.length : 0;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="mb-1.5 block text-sm font-semibold text-slate-700"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        value={value}
        rows={4}
        className={cn(
          "block w-full rounded-xl border bg-white/90 backdrop-blur-sm px-3.5 py-2.5 text-base outline-none text-slate-800 placeholder:text-slate-400 font-medium transition-all duration-300 shadow-sm",
          "focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 focus:shadow-glow",
          error ? "border-red-400 focus:ring-red-400/10" : "border-slate-200 hover:border-slate-300",
          className,
        )}
        aria-invalid={!!error}
        maxLength={maxChars}
        {...rest}
      />
      <div className="mt-1 flex justify-between text-sm">
        {error ? (
          <span role="alert" className="text-urgency-red">
            {error}
          </span>
        ) : (
          <span />
        )}
        {typeof maxChars === "number" && (
          <span className="text-gray-500">
            {length}/{maxChars}
          </span>
        )}
      </div>
    </div>
  );
});
