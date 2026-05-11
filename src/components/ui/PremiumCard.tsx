import React from "react";
import { cn } from "@/lib/utils";

interface PremiumCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverEffect?: boolean;
}

export function PremiumCard({
  children,
  className,
  hoverEffect = false,
  ...props
}: PremiumCardProps) {
  return (
    <div
      className={cn(
        "bg-card rounded-2xl md:rounded-3xl p-6 md:p-8 border border-border shadow-sm transition-all duration-300",
        hoverEffect && "hover:shadow-xl hover:border-accent/40 hover:-translate-y-1",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
