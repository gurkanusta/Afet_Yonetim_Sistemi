import type { ReactNode } from "react";
import { cn } from "@/utils/classNames";

type Tone = "red" | "yellow" | "green" | "gray" | "blue";

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}

const toneCls: Record<Tone, string> = {
  red: "bg-red-50/80 text-red-700 ring-red-500/20 shadow-sm",
  yellow: "bg-amber-50/80 text-amber-700 ring-amber-500/20 shadow-sm",
  green: "bg-emerald-50/80 text-emerald-700 ring-emerald-500/20 shadow-sm",
  gray: "bg-slate-100/80 text-slate-600 ring-slate-500/10 shadow-sm",
  blue: "bg-indigo-50/80 text-indigo-700 ring-indigo-500/20 shadow-sm",
};

export function Badge({ tone = "gray", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1",
        toneCls[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
