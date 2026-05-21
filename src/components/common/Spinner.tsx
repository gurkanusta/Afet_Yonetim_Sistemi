import { cn } from "@/utils/classNames";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

export function Spinner({ size = "md", label = "Yükleniyor", className }: SpinnerProps) {
  const sizes = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-10 w-10" }[size];
  return (
    <div
      role="status"
      aria-label={label}
      className={cn("inline-flex items-center gap-2 text-brand-700", className)}
    >
      <span
        className={cn(
          "inline-block animate-spin rounded-full border-2 border-current border-t-transparent",
          sizes,
        )}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
