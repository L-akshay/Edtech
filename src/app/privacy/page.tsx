import type { Metadata } from "next"
import { NavbarLanding } from "@/components/NavbarLanding"
import FooterSection from "@/components/FooterSection"
import Link from "next/link"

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
        <div className="max-w-3xl mx-auto">
          <h1 className="font-serif text-[2rem] md:text-[2.8rem] font-bold text-black text-center mb-10">
            Privacy Policy
          </h1>

          <div className="space-y-10 text-gray-700 text-base leading-relaxed">
            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Information We Collect</h2>
              <p>
                We collect information you provide when registering or subscribing, including your name, email address,
                and payment details. We also collect basic usage data to improve our platform.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">How We Use Your Information</h2>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>To provide and manage your tutoring sessions</li>
                <li>To process payments securely via Stripe</li>
                <li>To send progress reports and account updates</li>
                <li>To improve our platform and tutor matching</li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Data Security</h2>
              <p>
                We implement industry-standard security measures including encryption in transit (TLS) and at rest.
                Your data is never sold to third parties or used for advertising.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Session Recordings</h2>
              <p>
                Live tutoring sessions are not recorded by default. If recordings are enabled for a session,
                both parties will be notified and must consent before recording begins.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Your Rights</h2>
              <p>
                You have the right to access, correct, or delete your personal data at any time. To make a request,
                contact us at{" "}
                <Link href="mailto:privacy@quranmasteronline.com" className="underline text-black">
                  privacy@quranmasteronline.com
                </Link>
                . We will respond within 30 days.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Third-Party Services</h2>
              <p>
                We use Stripe for payment processing (PCI-DSS compliant) and Firebase for authentication.
                These partners operate under strict data protection agreements.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Policy Updates</h2>
              <p>
                We may update this policy from time to time. Material changes will be communicated via email
                at least 30 days in advance.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-bold text-black mb-3">Contact</h2>
              <p>
                For privacy questions, email{" "}
                <Link href="mailto:privacy@quranmasteronline.com" className="underline text-black">
                  privacy@quranmasteronline.com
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
