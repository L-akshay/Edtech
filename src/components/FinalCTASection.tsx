"use client";
import { useState } from "react";
import Image from "next/image";

function FinalCTASection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    const subject = encodeURIComponent(`Enquiry from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    );
    window.location.href = `mailto:support@learnquranonline.com?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <section className="py-28 px-6 bg-black" id="contact-cta">
      <div className="max-w-[1000px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-16 items-start">

          {/* Left — copy */}
          <div className="lg:w-[42%] flex-shrink-0">
            <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase mb-5">
              Get in Touch
            </p>
            <div className="flex">
            <Image
              src="/bismillah.png"
              alt="Bismillah"
              className="w-64 sm:w-70 brightness-0 invert opacity-90"
              width={800}
              height={90}
            />
          </div>
            <h2 className="font-serif text-[2.2rem] sm:text-[3rem] font-normal text-white leading-tight mb-6">
              Your journey with the Quran starts here.
            </h2>
            <p className="text-gray-400 text-base leading-relaxed mb-8">
              Have a question about a programme, your schedule, or whether we are the right fit?
              Send us a message and we will respond within 24 hours.
            </p>

            {/* Trust signals */}
            <div className="flex flex-col gap-3">
              {[
                "No automated responses — a real person replies",
                "Assessment calls scheduled within 2 business days",
                "No obligation to enrol after enquiring",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#d4f000] flex-shrink-0" />
                  <p className="text-sm text-gray-400 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — form */}
          <div className="w-full lg:flex-1">
            {submitted ? (
              <div className="border border-white/10 rounded-2xl p-10 text-center flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#d4f000] flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 10l4 4 8-8" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="font-serif text-xl font-normal text-white">Message sent</h3>
                <p className="text-sm text-gray-400 max-w-[300px] leading-relaxed">
                  Your email client should have opened. We will get back to you within 24 hours.
                </p>
                <button
                  onClick={() => { setSubmitted(false); setName(""); setEmail(""); setMessage(""); }}
                  className="mt-2 text-xs text-gray-500 hover:text-white transition-colors underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="border border-white/10 rounded-2xl p-8 flex flex-col gap-5"
              >
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ahmed Hassan"
                    required
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-white/30 transition-colors"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-white/30 transition-colors"
                  />
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Your Question or Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your goals, current level, or any questions you have..."
                    required
                    rows={4}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-white/30 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-accent text-sm py-3.5 rounded-full font-semibold mt-1"
                >
                  Send Message
                </button>

                <p className="text-xs text-gray-600 text-center">
                  We respond within 24 hours. No spam, no pressure.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCTASection;
