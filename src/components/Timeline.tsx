"use client";
import { useEffect, useRef, useState } from "react";

// Vertical scroll-driven timeline line — used inside HowItWorksSection
// Pass `steps` count so dots are evenly distributed
export default function Timeline({ steps = 3 }: { steps?: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const windowH = window.innerHeight;
      // Start filling when top of track hits 80% down viewport
      // Complete when bottom of track hits 20% down viewport
      const start = windowH * 0.8;
      const end = windowH * 0.2 - rect.height;
      const total = start - end;
      const current = start - rect.top;
      setProgress(Math.min(Math.max(current / total, 0), 1));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const dotThresholds = Array.from(
    { length: steps },
    (_, i) => i / (steps - 1)
  );

  return (
    <div ref={trackRef} className="relative flex flex-col items-center">
      {/* Track */}
      <div className="relative w-[2px] bg-[#e5e5e5]" style={{ height: "100%" }}>
        {/* Fill */}
        <div
          className="absolute top-0 left-0 w-full bg-black origin-top"
          style={{
            height: `${progress * 100}%`,
            transition: "height 0.08s linear",
          }}
        />
        {/* Dots */}
        {dotThresholds.map((threshold, i) => (
          <div
            key={i}
            className={`absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 transition-all duration-500 ${
              progress >= threshold
                ? "bg-black border-black"
                : "bg-white border-[#d0d0d0]"
            }`}
            style={{ top: `${threshold * 100}%`, transform: "translate(-50%, -50%)" }}
          />
        ))}
      </div>
    </div>
  );
}
