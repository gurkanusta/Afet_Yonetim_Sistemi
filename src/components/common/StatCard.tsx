import type { ReactNode } from "react";
import { cn } from "@/utils/classNames";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "red" | "yellow" | "green" | "blue";
  icon?: ReactNode;
}

const toneCls: Record<NonNullable<StatCardProps["tone"]>, { card: string; icon: string; text: string; border: string }> = {
  default: {
    card: "bg-white/80 backdrop-blur-md border-slate-100 shadow-glass hover:shadow-glass-lg",
    icon: "bg-slate-50 text-slate-600",
    text: "text-slate-900",
    border: "border-b-2 border-b-slate-300",
  },
  red: {
    card: "bg-red-50/40 backdrop-blur-md border-red-100 shadow-glass hover:shadow-glow-red hover:border-red-200/80 animate-pulse-glow-red",
    icon: "bg-red-100 text-red-600",
    text: "text-red-700",
    border: "border-b-2 border-b-red-500",
  },
  yellow: {
    card: "bg-amber-50/40 backdrop-blur-md border-amber-100 shadow-glass hover:shadow-glass-lg hover:border-amber-200/80",
    icon: "bg-amber-100 text-amber-600",
    text: "text-amber-700",
    border: "border-b-2 border-b-amber-500",
  },
  green: {
    card: "bg-emerald-50/40 backdrop-blur-md border-emerald-100 shadow-glass hover:shadow-glow-green hover:border-emerald-200/80",
    icon: "bg-emerald-100 text-emerald-600",
    text: "text-emerald-700",
    border: "border-b-2 border-b-emerald-500",
  },
  blue: {
    card: "bg-indigo-50/40 backdrop-blur-md border-indigo-100 shadow-glass hover:shadow-glow hover:border-indigo-200/80",
    icon: "bg-indigo-100 text-indigo-600",
    text: "text-indigo-700",
    border: "border-b-2 border-b-indigo-500",
  },
};

export function StatCard({ label, value, hint, tone = "default", icon }: StatCardProps) {
  const styles = toneCls[tone];
  return (
    <div
      className={cn(
        "relative flex items-start justify-between rounded-2xl border p-5 transition-all duration-300",
        styles.card,
        styles.border,
      )}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <p className={cn("mt-2 text-3xl font-extrabold tracking-tight", styles.text)}>{value}</p>
        {hint && <p className="mt-1 text-xs text-slate-400 font-medium">{hint}</p>}
      </div>
      {icon && (
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl text-2xl shadow-sm transition-transform duration-300 hover:scale-110", styles.icon)}>
          {icon}
        </div>
      )}
    </div>
  );
}
