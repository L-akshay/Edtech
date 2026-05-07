import type { Metadata } from "next"
import { NavbarLanding } from "@/components/NavbarLanding"
import FooterSection from "@/components/FooterSection"
import PrivacyContent from "./PrivacyContent"

export const metadata: Metadata = {
  title: "Privacy Policy - Learn Quran Online",
  description: "How Learn Quran Online collects, uses, and protects your personal information.",
}

export default function PrivacyPage() {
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
      <main className="pt-24 pb-20 px-6">
          <PrivacyContent />
      </main>
      <FooterSection />
    </div>
  )
}
