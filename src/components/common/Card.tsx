import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/classNames";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function Card({ title, actions, children, className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-100 bg-white/80 backdrop-blur-md shadow-glass hover:shadow-glass-lg hover:border-slate-200/80 transition-all duration-300",
        className,
      )}
      {...rest}
    >
      {(title || actions) && (
        <div className="flex items-center justify-between border-b border-slate-100/80 px-6 py-4">
          {title && <h3 className="text-base font-semibold bg-gradient-to-r from-slate-800 to-slate-900 bg-clip-text text-transparent">{title}</h3>}
          {actions}
        </div>
      )}
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}
