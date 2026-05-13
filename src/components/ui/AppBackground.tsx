import React from "react";
import { cn } from "@/lib/utils";

interface AppBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  patternOpacity?: number;
}

export function AppBackground({
  children,
  className,
  patternOpacity = 0.04,
  ...props
}: AppBackgroundProps) {
  return (
    <div
      className={cn("min-h-screen bg-background relative overflow-x-hidden", className)}
      {...props}
    >
      {/* Geometric Pattern Overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: "url('/bg-pattern.png')",
          backgroundRepeat: "repeat",
          backgroundSize: "auto",
          opacity: patternOpacity,
        }}
      />
      {/* Content wrapper */}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
