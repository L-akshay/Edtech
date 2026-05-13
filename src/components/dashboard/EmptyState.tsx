import React from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Intentional empty state used when a list or section has no data.
 * Replaces scattered inline empty-state patterns.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-accent/40 bg-accent/5 p-8 text-center",
        className
      )}
    >
      {icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/25 bg-white text-primary shadow-sm">
          {icon}
        </div>
      )}
      <div className="space-y-1">
        <p className="font-serif text-lg font-bold text-primary">{title}</p>
        {description && (
          <p className="mx-auto max-w-md text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
