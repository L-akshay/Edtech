"use client";
import { useLanguage } from "@/providers/LanguageProvider";

export default function PrivacyContent() {
  const { t } = useLanguage();
  
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="font-serif text-[2rem] md:text-[2.8rem] font-bold text-black text-center mb-10">
        {t.privacy.title}
      </h1>

      <div className="space-y-10 text-gray-700 text-base leading-relaxed">
        {t.privacy.sections.map((sec, i) => (
          <section key={i}>
            <h2 className="font-serif text-xl font-bold text-black mb-3">{sec.title}</h2>
            {sec.list ? (
              <ul className="list-disc list-inside space-y-2 ml-2">
                {sec.list.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>{sec.body}</p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
