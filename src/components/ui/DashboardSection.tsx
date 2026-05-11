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
    <section className={cn("flex flex-col gap-6 mb-10", className)} {...props}>
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {title && <h2 className="text-2xl font-serif font-bold text-primary">{title}</h2>}
            {description && <p className="text-muted-foreground text-sm mt-1">{description}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </section>
  );
}
