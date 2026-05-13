import React from "react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status:
    | "active"
    | "live"
    | "completed"
    | "scheduled"
    | "pending"
    | "warning"
    | "error"
    | "cancelled"
    | "default";
  children: React.ReactNode;
}

export function StatusBadge({
  status,
  children,
  className,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold tracking-wide uppercase transition-all duration-200",
        {
          "border-emerald-200 bg-emerald-50 text-emerald-700":
            status === "completed",
          "border-green-200 bg-green-50 text-green-700":
            status === "active" || status === "live",
          "border-accent/30 bg-accent/15 text-primary":
            status === "scheduled" || status === "pending",
          "border-amber-200 bg-amber-50 text-amber-700": status === "warning",
          "border-destructive/20 bg-destructive/10 text-destructive":
            status === "error",
          "border-border bg-muted/60 text-muted-foreground":
            status === "default" || status === "cancelled",
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
