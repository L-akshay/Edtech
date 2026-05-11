import React from "react";
import { cn } from "@/lib/utils";

interface SectionTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  badge?: string;
  align?: "left" | "center" | "right";
  showDivider?: boolean;
}

export function SectionTitle({
  title,
  subtitle,
  badge,
  align = "center",
  showDivider = false,
  className,
  ...props
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "mb-12",
        {
          "text-left": align === "left",
          "text-center": align === "center",
          "text-right": align === "right",
        },
        className
      )}
      {...props}
    >
      {badge && (
        <div className="inline-block bg-primary/5 text-primary font-semibold tracking-wider uppercase text-xs px-4 py-1.5 rounded-full mb-4 font-sans">
          {badge}
        </div>
      )}
      <h2 className="font-serif text-4xl md:text-5xl lg:text-[3.5rem] font-bold text-primary mb-6 leading-tight">
        {title}
      </h2>
      {showDivider && (
        <div className={cn("flex items-center gap-3 my-6", align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start")}>
          <div className="h-px w-12 bg-accent/40" />
          <span className="text-accent/60 text-xs">✦</span>
          <div className="h-px w-12 bg-accent/40" />
        </div>
      )}
      {subtitle && (
        <p className={cn("text-muted-foreground font-sans text-lg leading-relaxed", align === "center" && "mx-auto max-w-[600px]")}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
