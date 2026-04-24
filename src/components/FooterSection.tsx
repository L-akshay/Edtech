import Link from "next/link";

const footerLinks = {
  Learn: [
    { label: "Quran Reading", href: "#courses" },
    { label: "Tajweed Rules", href: "#courses" },
    { label: "Quran Memorization", href: "#courses" },
    { label: "Islamic Studies", href: "#courses" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
    { label: "Pricing", href: "#pricing" },
  ],
  Support: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Use", href: "/terms" },
    { label: "FAQ", href: "#faqs" },
  ],
};

function FooterSection() {
  return (
    <footer className="bg-black text-white">
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <span className="font-serif text-xl font-bold">
              Learn Quran Online
            </span>
            <p className="text-sm text-gray-400 leading-relaxed">
              Certified online Quran tutors for students of all ages and levels,
              available worldwide.
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group} className="flex flex-col gap-3">
              <span className="text-sm font-semibold text-white">{group}</span>
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        {/* <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500 font-sans">
            © 2026 Learn Quran Online. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-xs text-gray-500 hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-xs text-gray-500 hover:text-white transition-colors">
              Terms of Use
            </Link>
          </div>
        </div> */}

      </div>
    </footer>
  );
}

export default FooterSection;
