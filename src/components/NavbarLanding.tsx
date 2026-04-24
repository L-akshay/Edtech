"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useGlobalSettings } from "@/providers/GlobalSettingsProvider";
import { IconMenu2, IconX } from "@tabler/icons-react";

export function NavbarLanding() {
  const { navigation } = useGlobalSettings();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white shadow-sm" : "bg-white"
      }`}
    >
      <div className="w-full max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="font-serif text-xl font-bold tracking-tight text-black"
        >
          Learn Quran Online
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-black rounded-full hover:bg-gray-100 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-3">
          {/* <Link
            href="#"
            className="text-sm font-semibold text-black hover:underline"
          >
            Sign in
          </Link> */}
          <Link href="#contact-cta" className="btn-accent text-sm">
            Start Free Trial
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden p-2 rounded-md"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <IconX size={22} /> : <IconMenu2 size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-3">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-gray-700 py-2"
            >
              {item.label}
            </Link>
          ))}
          <Link href="#contact-cta" className="btn-accent text-sm mt-2 text-center">
            Start Free Trial
          </Link>
        </div>
      )}
    </header>
  );
}
