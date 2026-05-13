import { NavbarLanding } from "@/components/NavbarLanding";
import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import ComparisonSection from "@/components/ComparisonSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FAQSection from "@/components/FAQSection";
import FinalCTASection from "@/components/FinalCTASection";
import FooterSection from "@/components/FooterSection";
import PlatformExperienceSection from "@/components/PlatformExperienceSection";
import { auth } from "@/auth";
import { dashboardPathForRole } from "@/lib/callback-url";
import { getHomePageContent } from "@/lib/home";
import { getAllTestimonials } from "@/lib/testimonials";
import WhoStudiesWithUs from "@/components/WhoStudiesWithUs";
import CoursesSection from "@/components/CoursesSection";

export default async function Home() {
  const session = await auth();
  const homeContent = getHomePageContent();
  const testimonials = getAllTestimonials();
  const isAuthenticated = Boolean(session?.user);
  const authCta = {
    href: isAuthenticated ? dashboardPathForRole(session?.user.role) : "/login",
    navLabel: isAuthenticated ? "Go to Dashboard" : "Login",
    heroLabel: isAuthenticated ? "Go to Dashboard" : "Login to Dashboard",
  };

  return (
    <div className="islamic-pattern min-h-screen w-full">
      <NavbarLanding authCta={authCta} />

      <main>
        <HeroSection content={homeContent.hero} authCta={authCta} />

        <PlatformExperienceSection />

        <ComparisonSection />
        
        <CoursesSection />

        <HowItWorks />


        <WhoStudiesWithUs/>

        <PricingSection showFull={false} />

        <TestimonialsSection testimonials={testimonials} />

        <FAQSection />

        <FinalCTASection />
      </main>

      <FooterSection />
    </div>
  );
}
