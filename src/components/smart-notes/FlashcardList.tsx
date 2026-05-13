import { Layers } from "lucide-react";
import type { SmartNoteContent } from "@/lib/smart-notes";

type FlashcardListProps = {
  flashcards: SmartNoteContent["flashcards"];
};

export function FlashcardList({ flashcards }: FlashcardListProps) {
  if (flashcards.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-primary">
          <Layers className="h-4 w-4" />
        </span>
        <h3 className="font-serif text-xl font-bold text-primary">
          Flashcards
        </h3>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {flashcards.map((card, index) => (
          <div
            key={`${card.front}-${index}`}
            className="rounded-2xl border border-accent/25 bg-white/80 p-4 shadow-sm shadow-primary/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
              Card {index + 1}
            </p>
            <p className="mt-2 font-semibold text-primary">{card.front}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {card.back}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
