import { NavbarLanding } from "@/components/NavbarLanding";
import HeroSection from "@/components/HeroSection";
import ProbSolSection from "@/components/CoursesSection";
import HowItWorks from "@/components/HowItWorksSection";
import FeaturesSection from "@/components/FeaturesSection";
import PricingSection from "@/components/PricingSection";
import ComparisonSection from "@/components/ComparisonSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FAQSection from "@/components/FAQSection";
import FinalCTASection from "@/components/FinalCTASection";
import FooterSection from "@/components/FooterSection";
import { getHomePageContent } from "@/lib/home";
import { getPricingPageContent } from "@/lib/pricing";
import { getAllTestimonials } from "@/lib/testimonials";
import WhoStudiesWithUs from "@/components/WhoStudiesWithUs";

export default function Home() {
  const homeContent = getHomePageContent();
  const pricingContent = getPricingPageContent();
  const testimonials = getAllTestimonials();

  return (
    <div
      className="w-full min-h-screen"
      style={{
        backgroundImage: `
      linear-gradient(rgba(250, 250, 250, 0.7), rgba(245, 245, 245, 0.7)),
      url('/bg-pattern.png')
    `,
        backgroundRepeat: "repeat",
        backgroundSize: "auto",
      }}
    >
      <NavbarLanding />

      <main>
        <HeroSection content={homeContent.hero} />

        <ProbSolSection />

        <HowItWorks />
        
        {/* <SocialProof content={homeContent.socialProof} /> */}

        {/* <FeaturesSection content={homeContent.features} /> */}

        <ComparisonSection />

        <WhoStudiesWithUs/>

        <PricingSection content={pricingContent} />

        <TestimonialsSection testimonials={testimonials} />

        <FAQSection />

        <FinalCTASection />
      </main>

      <FooterSection />
    </div>
  );
}
