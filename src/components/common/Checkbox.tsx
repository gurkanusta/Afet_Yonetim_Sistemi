"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/classNames";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, className, id, ...rest },
  ref,
) {
  const cbId = id ?? rest.name;
  return (
    <div>
      <label htmlFor={cbId} className="flex cursor-pointer items-start gap-2.5">
        <input
          ref={ref}
          id={cbId}
          type="checkbox"
          className={cn(
            "mt-0.5 h-4.5 w-4.5 rounded border-slate-300 text-brand-600 transition-all cursor-pointer",
            "focus:ring-4 focus:ring-brand-500/10 focus:ring-offset-0",
            className,
          )}
          aria-invalid={!!error}
          {...rest}
        />
        <span className="text-sm text-slate-600 font-medium select-none">{label}</span>
      </label>
      {error && (
        <p role="alert" className="mt-1 text-sm text-urgency-red">
          {error}
        </p>
      )}
    </div>
  );
});
