import type { PricingPageContent } from "@/lib/pricing";
import Link from "next/link";

const CheckIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3 8L6.5 11.5L13 5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function PricingSection({ content }: { content?: PricingPageContent | null }) {
  const heading = content?.heading ?? "Simple Plans for Every Learner";
  const subheading = content?.subheading ?? "No hidden fees. Cancel anytime.";
  const plans = content?.plans ?? [];

  return (
    <section className="py-24 px-6" id="pricing">
      <div className="max-w-[1100px] mx-auto text-center">
        <h2 className="font-serif text-[2.2rem] sm:text-[3rem] font-normal text-black mb-3">
          {heading}
        </h2>
        <p className="text-gray-600 text-lg mb-14 font-sans">{subheading}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {plans.map((plan, i) => {
            const isPopular = !!plan.badge;
            return (
              <div
                key={i}
                className={`relative rounded-2xl p-8 flex flex-col gap-6 card-hover ${
                  isPopular
                    ? "bg-black text-white"
                    : "bg-white border border-[#e5e5e5]"
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#d4f000] text-black text-xs font-bold px-4 py-1 rounded-full">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <p
                    className={`font-sans text-sm font-semibold mb-2 ${
                      isPopular ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {plan.name}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif text-[2.5rem] font-bold">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span
                        className={`text-sm font-sans ${
                          isPopular ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {plan.period}
                      </span>
                    )}
                  </div>
                </div>

                <ul className="flex flex-col gap-3 flex-1">
                  {(plan.features ?? []).map((feature, j) => (
                    <li key={j} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex-shrink-0 ${
                          isPopular ? "text-[#d4f000]" : "text-black"
                        }`}
                      >
                        <CheckIcon />
                      </span>
                      <span
                        className={`text-sm font-sans ${
                          isPopular ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.ctaLink ?? "#"}
                  className={`text-center text-sm font-semibold rounded-full py-3 px-6 transition-all ${
                    isPopular
                      ? "bg-[#d4f000] text-black hover:opacity-90"
                      : "border-2 border-black text-black hover:bg-black hover:text-white"
                  }`}
                >
                  {plan.ctaText ?? "Get Started"}
                </Link>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-sm text-gray-500 font-sans">
          All plans include a free trial session. No credit card required to start.
        </p>
      </div>
    </section>
  );
}

export default PricingSection;
