"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/classNames";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftAddon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leftAddon, rightAddon, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-semibold text-slate-700"
        >
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex items-center rounded-xl border bg-white/90 backdrop-blur-sm transition-all duration-300 shadow-sm",
          "focus-within:ring-4 focus-within:ring-brand-500/10 focus-within:border-brand-500 focus-within:shadow-glow",
          error ? "border-red-400 focus-within:ring-red-400/10" : "border-slate-200 hover:border-slate-300",
        )}
      >
        {leftAddon && (
          <span className="pl-3.5 text-sm text-slate-400 select-none font-medium">{leftAddon}</span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "h-11 w-full bg-transparent px-3.5 text-base outline-none text-slate-800 placeholder:text-slate-400 font-medium",
            "disabled:cursor-not-allowed disabled:bg-slate-50",
            className,
          )}
          aria-invalid={!!error}
          {...rest}
        />
        {rightAddon && <span className="pr-3.5 text-slate-400 font-medium">{rightAddon}</span>}
      </div>
      {error ? (
        <p role="alert" className="mt-1 text-sm text-urgency-red">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-sm text-gray-500">{hint}</p>
      ) : null}
    </div>
  );
});
