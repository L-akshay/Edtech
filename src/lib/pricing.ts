import fs from "fs";
import path from "path";

const pricingPath = path.join(process.cwd(), "content/pricing/index.json");

export interface PricingPlan {
  name: string;
  price: string;
  period?: string;
  badge?: string;
  features?: string[];
  ctaText?: string;
  ctaLink?: string;
}

export interface PricingPageContent {
  heading?: string;
  subheading?: string;
  monthlyLabel?: string;
  yearlyLabel?: string;
  plans: PricingPlan[];
}

const defaultPricing: PricingPageContent = {
  heading: "Simple, Transparent Pricing",
  subheading: "No tiers. No credits. No surprises.",
  monthlyLabel: "Monthly",
  yearlyLabel: "Yearly",
  plans: [],
};

export function getPricingPageContent(): PricingPageContent {
  try {
    if (!fs.existsSync(pricingPath)) return defaultPricing;
    const raw = fs.readFileSync(pricingPath, "utf8");
    const data = JSON.parse(raw) as PricingPageContent;
    return { ...defaultPricing, ...data, plans: data.plans ?? defaultPricing.plans };
  } catch {
    return defaultPricing;
  }
}
