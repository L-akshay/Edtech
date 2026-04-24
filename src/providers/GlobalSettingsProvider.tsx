"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { GlobalSettings } from "@/lib/global";

const GlobalSettingsContext = createContext<GlobalSettings | null>(null);

export function GlobalSettingsProvider({
  settings,
  children,
}: {
  settings: GlobalSettings;
  children: ReactNode;
}) {
  return (
    <GlobalSettingsContext.Provider value={settings}>
      {children}
    </GlobalSettingsContext.Provider>
  );
}

export function useGlobalSettings(): GlobalSettings {
  const ctx = useContext(GlobalSettingsContext);
  if (!ctx) {
    return {
      navigation: [
        { label: "Courses", href: "/courses" },
        { label: "How it works", href: "/#howitworks" },
        { label: "Features", href: "#features" },
        { label: "Pricing", href: "#pricing" },
        { label: "FAQ", href: "#faqs" },
      ],
      footer: {
        social: [],
        copyright: "2026 Learn Quran Online. All rights reserved.",
        menu: [
          { label: "Privacy Policy", href: "/privacy" },
          { label: "Terms of Use", href: "/terms" },
        ],
      },
      seo: {},
    };
  }
  return ctx;
}
