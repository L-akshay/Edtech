import type { Metadata } from "next"
import { NavbarLanding } from "@/components/NavbarLanding"
import FooterSection from "@/components/FooterSection"
import TermsContent from "./TermsContent"

export const metadata: Metadata = {
  title: "Terms of Use - Learn Quran Online",
  description: "Terms of Use for Learn Quran Online. Learn about your rights, responsibilities, and our service policies.",
}

export default function TermsPage() {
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
          <TermsContent />
      </main>
      <FooterSection />
    </div>
  )
}
