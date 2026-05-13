import React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Consistent page-level header used across all dashboard pages.
 * Replaces the scattered `<h1>` + `<p>` patterns.
 */
export function PageHeader({
  title,
  description,
  action,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border/80 bg-white/85 p-5 shadow-sm shadow-primary/5 sm:flex sm:items-start sm:justify-between sm:p-6",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:url('/bg-pattern.png')]" />
      <div className="relative min-w-0">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-accent">
          QuranLearn
        </p>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-primary sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action && <div className="relative mt-4 shrink-0 sm:mt-0">{action}</div>}
    </div>
  );
}
