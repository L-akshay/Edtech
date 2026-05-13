import { BookMarked, Languages } from "lucide-react";
import type { SmartNoteContent } from "@/lib/smart-notes";

type ImportantTermsProps = {
  terms: SmartNoteContent["importantTerms"];
  vocabulary: SmartNoteContent["vocabulary"];
};

export function ImportantTerms({ terms, vocabulary }: ImportantTermsProps) {
  if (terms.length === 0 && vocabulary.length === 0) return null;

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      {terms.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-5 shadow-sm shadow-primary/5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BookMarked className="h-4 w-4" />
            </span>
            <h3 className="font-serif text-lg font-bold text-primary">
              Important Terms
            </h3>
          </div>
          <div className="space-y-3">
            {terms.map((item, index) => (
              <div key={`${item.term}-${index}`} className="border-t pt-3 first:border-t-0 first:pt-0">
                <p className="font-semibold text-primary">{item.term}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {item.meaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {vocabulary.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-accent/25 bg-accent/5 p-5 shadow-sm shadow-primary/5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-primary">
              <Languages className="h-4 w-4" />
            </span>
            <h3 className="font-serif text-lg font-bold text-primary">
              Arabic Vocabulary
            </h3>
          </div>
          <div className="space-y-3">
            {vocabulary.map((item, index) => (
              <div key={`${item.word}-${index}`} className="border-t border-accent/25 pt-3 first:border-t-0 first:pt-0">
                <p className="font-semibold text-primary">{item.word}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {item.meaning}
                </p>
                {item.example && (
                  <p className="mt-1 text-xs font-medium text-primary/70">
                    Example: {item.example}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
