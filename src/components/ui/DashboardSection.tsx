import React from "react";
import { cn } from "@/lib/utils";

interface DashboardSectionProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function DashboardSection({
  title,
  description,
  action,
  children,
  className,
  ...props
}: DashboardSectionProps) {
  return (
    <section className={cn("flex flex-col gap-5 mb-10", className)} {...props}>
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {title && (
              <div className="flex items-center gap-3">
                <span className="hidden h-8 w-1 rounded-full bg-accent sm:block" />
                <h2 className="font-serif text-2xl font-bold text-primary">
                  {title}
                </h2>
              </div>
            )}
            {description && (
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:pl-4">
                {description}
              </p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </section>
  );
}
