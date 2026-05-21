"use client";

import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/utils/classNames";

interface Option {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Option[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, options, placeholder, className, id, ...rest },
  ref,
) {
  const selectId = id ?? rest.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-sm font-semibold text-slate-700"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={cn(
          "h-11 w-full rounded-xl border bg-white/90 backdrop-blur-sm px-3.5 text-base text-slate-800 font-medium transition-all duration-300 shadow-sm cursor-pointer",
          "focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 focus:shadow-glow",
          error ? "border-red-400 focus:ring-red-400/10" : "border-slate-200 hover:border-slate-300",
          className,
        )}
        aria-invalid={!!error}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="mt-1 text-sm text-urgency-red">
          {error}
        </p>
      )}
    </div>
  );
});
