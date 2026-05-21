"use client";

import { useEffect, type ReactNode } from "react";
import { IoClose } from "react-icons/io5";
import { cn } from "@/utils/classNames";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  footer?: ReactNode;
  theme?: "light" | "dark";
}

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
  footer,
  theme = "light",
}: ModalProps) {
  // ESC ile kapatma + scroll kilitleme: body overflow'unu modal açıkken kapatır.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const sizeCls = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
  }[size];

  const isDark = theme === "dark";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-[4px] p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full overflow-hidden rounded-t-[24px] shadow-2xl transition-all duration-300 sm:rounded-[24px] animate-fade-in-up",
          sizeCls,
          isDark
            ? "bg-slate-900/95 backdrop-blur-xl border border-slate-800 text-slate-100 shadow-slate-950/50"
            : "bg-white/95 backdrop-blur-xl border border-white/60 text-slate-900 shadow-slate-200/50"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between border-b px-6 py-4",
            isDark ? "border-slate-800/80 bg-slate-950/40" : "border-slate-100 bg-slate-50/50"
          )}
        >
          <h2
            id="modal-title"
            className={cn(
              "text-lg font-bold tracking-tight",
              isDark ? "text-slate-100" : "text-slate-800"
            )}
          >
            {title}
          </h2>
          <button
            type="button"
            aria-label="Kapat"
            className={cn(
              "rounded-full p-1.5 transition-all duration-200 hover:scale-105 active:scale-95",
              isDark
                ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            )}
            onClick={onClose}
          >
            <IoClose className="h-5 w-5" />
          </button>
        </div>
        
        <div className={cn("max-h-[70vh] overflow-y-auto px-6 py-5", isDark ? "bg-slate-900/20" : "bg-white/30")}>
          {children}
        </div>
        
        {footer && (
          <div
            className={cn(
              "flex justify-end gap-2.5 border-t px-6 py-4",
              isDark ? "border-slate-800/80 bg-slate-950/40" : "border-slate-100 bg-slate-50/50"
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
