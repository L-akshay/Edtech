import React from "react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: "active" | "completed" | "pending" | "error" | "default";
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
        "inline-flex items-center px-3 py-1 rounded-md text-xs font-bold tracking-wide uppercase",
        {
          "bg-green-100 text-green-700": status === "completed",
          "bg-accent/20 text-primary": status === "active",
          "bg-yellow-100 text-yellow-800": status === "pending",
          "bg-destructive/10 text-destructive": status === "error",
          "bg-muted text-muted-foreground": status === "default",
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
