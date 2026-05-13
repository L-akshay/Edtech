import { format } from "date-fns";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  SMART_NOTES_DISCLAIMER,
  type SmartNoteContent,
} from "@/lib/smart-notes";
import { FlashcardList } from "@/components/smart-notes/FlashcardList";
import { ImportantTerms } from "@/components/smart-notes/ImportantTerms";
import { QuizPreview } from "@/components/smart-notes/QuizPreview";

type SmartNotesViewerProps = {
  title: string;
  content: SmartNoteContent;
  sessionTitle?: string | null;
  updatedAt?: Date | string | null;
  compact?: boolean;
};

function BulletList({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  return (
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex gap-2 text-sm leading-6 text-muted-foreground">
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function SmartNotesViewer({
  title,
  content,
  sessionTitle,
  updatedAt,
  compact = false,
}: SmartNotesViewerProps) {
  const updatedDate = updatedAt ? new Date(updatedAt) : null;

  return (
    <article className="overflow-hidden rounded-2xl border border-primary/10 bg-white/90 shadow-sm shadow-primary/5">
      <div className="border-b border-accent/25 bg-[linear-gradient(135deg,rgba(8,78,55,0.08),rgba(209,165,73,0.12))] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <StatusBadge status="active">Reviewed</StatusBadge>
              <span className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Notes
              </span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-primary sm:text-3xl">
              {title}
            </h2>
            {sessionTitle && (
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                Session: {sessionTitle}
              </p>
            )}
          </div>
          {updatedDate && (
            <p className="text-xs font-medium text-muted-foreground">
              Updated {format(updatedDate, "MMM d, yyyy")}
            </p>
          )}
        </div>
        <div className="mt-4 rounded-2xl border border-primary/10 bg-white/75 p-3 text-sm text-muted-foreground">
          {SMART_NOTES_DISCLAIMER}
        </div>
      </div>

      <div className={compact ? "space-y-5 p-5" : "space-y-6 p-5 sm:p-6"}>
        {content.summary && (
          <section className="space-y-2">
            <h3 className="font-serif text-xl font-bold text-primary">
              Class Summary
            </h3>
            <p className="text-sm leading-7 text-muted-foreground">
              {content.summary}
            </p>
          </section>
        )}

        {(content.keyTakeaways.length > 0 ||
          content.fiveMinuteRevision.length > 0) && (
          <section className="grid gap-4 lg:grid-cols-2">
            {content.keyTakeaways.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-5">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-primary" />
                  <h3 className="font-serif text-lg font-bold text-primary">
                    Key Takeaways
                  </h3>
                </div>
                <BulletList items={content.keyTakeaways} />
              </div>
            )}

            {content.fiveMinuteRevision.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-accent/25 bg-accent/5 p-5">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  <h3 className="font-serif text-lg font-bold text-primary">
                    5-Minute Revision
                  </h3>
                </div>
                <BulletList items={content.fiveMinuteRevision} />
              </div>
            )}
          </section>
        )}

        <ImportantTerms
          terms={content.importantTerms}
          vocabulary={content.vocabulary}
        />

        {(content.commonMistakes.length > 0 || content.homeworkRecap) && (
          <section className="grid gap-4 lg:grid-cols-2">
            {content.commonMistakes.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-700" />
                  <h3 className="font-serif text-lg font-bold text-primary">
                    Common Mistakes
                  </h3>
                </div>
                <BulletList items={content.commonMistakes} />
              </div>
            )}

            {content.homeworkRecap && (
              <div className="space-y-2 rounded-2xl border border-border/80 bg-card p-5">
                <h3 className="font-serif text-lg font-bold text-primary">
                  Homework Recap
                </h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  {content.homeworkRecap}
                </p>
              </div>
            )}
          </section>
        )}

        <FlashcardList flashcards={content.flashcards} />
        <QuizPreview quiz={content.quiz} />

        {content.teacherReviewNote && (
          <section className="rounded-2xl border border-primary/10 bg-primary/5 p-4 text-sm leading-6 text-primary">
            <span className="font-semibold">Teacher review note: </span>
            {content.teacherReviewNote}
          </section>
        )}
      </div>
    </article>
  );
}
