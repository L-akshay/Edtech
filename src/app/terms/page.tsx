import type { Metadata } from "next"
import { NavbarLanding } from "@/components/NavbarLanding"
import FooterSection from "@/components/FooterSection"
import Link from "next/link"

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
        <div className="max-w-3xl mx-auto">
          <h1 className="font-serif text-[2rem] md:text-[2.8rem] font-bold text-black text-center mb-10">
            Terms of Use
          </h1>

          <div className="space-y-10 text-gray-700 text-base leading-relaxed">
            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Acceptance of Terms</h2>
              <p>
                By using Learn Quran Online, you agree to be bound by these Terms of Use. If you do not agree,
                please do not use our service. Continued use after any changes constitutes acceptance of the updated terms.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Our Service</h2>
              <p>
                Learn Quran Online provides live, one-on-one online Quran tutoring sessions with certified teachers.
                Our platform connects students with qualified tutors for Quran reading, Tajweed, memorization, and Islamic studies.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Subscriptions & Payments</h2>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Subscription fees are billed monthly in advance</li>
                <li>You may cancel your subscription at any time from your account dashboard</li>
                <li>Refund requests are reviewed on a case-by-case basis</li>
                <li>Contact <Link href="mailto:info@quranmasteronline.com" className="underline text-black">info@quranmasteronline.com</Link> within 30 days of a charge for refund consideration</li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Prohibited Uses</h2>
              <p>You agree not to misuse our platform, including but not limited to: sharing account credentials, recording sessions without consent, or using the service for any unlawful purpose.</p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Intellectual Property</h2>
              <p>
                The Learn Quran Online name, logo, and platform design are our property. Course materials provided by tutors remain the property of their respective creators.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Limitation of Liability</h2>
              <p>
                Our total liability is limited to the amount you paid us in the last 12 months. We are not liable for indirect or consequential damages.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Contact</h2>
              <p>
                For questions about these terms, email us at{" "}
                <Link href="mailto:info@quranmasteronline.com" className="underline text-black">
                  info@quranmasteronline.com
                </Link>
              </p>
            </section>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  )
}
