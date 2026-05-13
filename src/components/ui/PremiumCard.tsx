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
        "premium-surface rounded-2xl p-5 md:p-7 transition-all duration-300",
        hoverEffect && "hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl hover:shadow-primary/10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
