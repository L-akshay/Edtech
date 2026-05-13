import { HelpCircle } from "lucide-react";
import type { SmartNoteContent } from "@/lib/smart-notes";

type QuizPreviewProps = {
  quiz: SmartNoteContent["quiz"];
};

export function QuizPreview({ quiz }: QuizPreviewProps) {
  if (quiz.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
          <HelpCircle className="h-4 w-4" />
        </span>
        <h3 className="font-serif text-xl font-bold text-primary">
          Quick Quiz
        </h3>
      </div>
      <div className="space-y-3">
        {quiz.map((item, index) => (
          <div
            key={`${item.question}-${index}`}
            className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm shadow-primary/5"
          >
            <p className="font-semibold text-primary">
              {index + 1}. {item.question}
            </p>
            {item.options.length > 0 && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {item.options.map((option) => (
                  <div
                    key={option}
                    className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2 text-sm text-muted-foreground"
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              <span className="font-semibold">Answer:</span> {item.answer}
            </div>
            {item.explanation && (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
