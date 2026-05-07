import fs from "fs";
import path from "path";

const globalPath = path.join(process.cwd(), "content/global/settings.json");

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  icon?: string;
}

export interface FooterMenuItem {
  label: string;
  href: string;
}

export interface GlobalSettings {
  navigation: NavItem[];
  footer: {
    social: SocialLink[];
    copyright: string;
    menu: FooterMenuItem[];
  };
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    favicon?: string;
  };
}

const defaultGlobal: GlobalSettings = {
  navigation: [
    { label: "Courses", href: "/courses" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Plug and Play", href: "/plug-and-play" },
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/#faqs" },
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

export function getGlobalSettings(): GlobalSettings {
  try {
    if (!fs.existsSync(globalPath)) return defaultGlobal;
    const raw = fs.readFileSync(globalPath, "utf8");
    const data = JSON.parse(raw) as GlobalSettings;
    return { ...defaultGlobal, ...data };
  } catch {
    return defaultGlobal;
  }
}
