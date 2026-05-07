import fs from "fs";
import path from "path";

const homePath = path.join(process.cwd(), "content/home/index.json");

export interface CtaButton {
  text: string;
  link: string;
}

export interface HeroContent {
  headline: string;
  subheadline?: string;
  ctas?: CtaButton[];
  backgroundImage?: string;
  backgroundVideo?: string;
}

export interface SocialProofLogo {
  image: string;
  alt?: string;
}

export interface SocialProofContent {
  heading?: string;
  subtext?: string;
  logos?: SocialProofLogo[];
}

export interface FeatureCard {
  icon?: string;
  title: string;
  description: string;
}

export interface FeaturesContent {
  sectionHeading?: string;
  cards?: FeatureCard[];
}

export interface HomePageContent {
  hero: HeroContent;
  socialProof: SocialProofContent;
  features: FeaturesContent;
}

const defaultHome: HomePageContent = {
  hero: {
    headline: "Learn Quran from the\nComfort of Your Home",
    subheadline: "Connect with certified Quran tutors for live, one-on-one sessions. Tajweed, reading, and memorization — for every age and level.",
    ctas: [{ text: "Start Free Trial", link: "/pricing" }],
  },
  socialProof: { heading: "", subtext: "", logos: [] },
  features: { sectionHeading: "", cards: [] },
};

export function getHomePageContent(): HomePageContent {
  try {
    if (!fs.existsSync(homePath)) return defaultHome;
    const raw = fs.readFileSync(homePath, "utf8");
    const data = JSON.parse(raw) as HomePageContent;
    return { ...defaultHome, ...data };
  } catch {
    return defaultHome;
  }
}
