"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  BookOpenCheck,
  Eye,
  Loader2,
  PencilLine,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/dashboard/EmptyState";
import {
  generateSmartNoteAction,
  publishSmartNoteAction,
  saveSmartNoteEditsAction,
  unpublishSmartNoteAction,
} from "@/app/(dashboard)/teacher/smart-notes/actions";
import {
  type SmartNoteContent,
  sanitizeSmartNoteContent,
} from "@/lib/smart-notes";
import { SmartNotesViewer } from "@/components/smart-notes/SmartNotesViewer";

export type SmartNoteEditorSession = {
  id: string;
  title: string;
  scheduledStart: string;
};

export type SmartNoteEditorItem = {
  id: string;
  title: string;
  status: "DRAFT" | "PUBLISHED";
  sourceText: string;
  content: SmartNoteContent;
  sessionId: string | null;
  sessionTitle: string | null;
  createdAt: string;
  updatedAt: string;
};

type SmartNotesEditorProps = {
  courseId: string;
  courseTitle: string;
  sessions: SmartNoteEditorSession[];
  initialSmartNotes: SmartNoteEditorItem[];
};

type EditableText = {
  summary: string;
  keyTakeaways: string;
  importantTerms: string;
  vocabulary: string;
  commonMistakes: string;
  homeworkRecap: string;
  fiveMinuteRevision: string;
  flashcards: string;
  quiz: string;
  teacherReviewNote: string;
};

const COURSE_LEVEL_VALUE = "course";

function lines(value: string): string[] {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function contentToEditableText(content: SmartNoteContent): EditableText {
  return {
    summary: content.summary,
    keyTakeaways: content.keyTakeaways.join("\n"),
    importantTerms: content.importantTerms
      .map((item) => `${item.term} | ${item.meaning}`)
      .join("\n"),
    vocabulary: content.vocabulary
      .map((item) => `${item.word} | ${item.meaning} | ${item.example}`)
      .join("\n"),
    commonMistakes: content.commonMistakes.join("\n"),
    homeworkRecap: content.homeworkRecap,
    fiveMinuteRevision: content.fiveMinuteRevision.join("\n"),
    flashcards: content.flashcards
      .map((item) => `${item.front} | ${item.back}`)
      .join("\n"),
    quiz: content.quiz
      .map(
        (item) =>
          `${item.question} | ${item.options.join("; ")} | ${item.answer} | ${item.explanation}`
      )
      .join("\n"),
    teacherReviewNote: content.teacherReviewNote,
  };
}

function editableTextToContent(value: EditableText): SmartNoteContent {
  return sanitizeSmartNoteContent({
    summary: value.summary.trim(),
    keyTakeaways: lines(value.keyTakeaways),
    importantTerms: lines(value.importantTerms).map((row) => {
      const [term = "", meaning = ""] = row.split("|").map((item) => item.trim());
      return { term, meaning };
    }),
    vocabulary: lines(value.vocabulary).map((row) => {
      const [word = "", meaning = "", example = ""] = row
        .split("|")
        .map((item) => item.trim());
      return { word, meaning, example };
    }),
    commonMistakes: lines(value.commonMistakes),
    homeworkRecap: value.homeworkRecap.trim(),
    fiveMinuteRevision: lines(value.fiveMinuteRevision),
    flashcards: lines(value.flashcards).map((row) => {
      const [front = "", back = ""] = row.split("|").map((item) => item.trim());
      return { front, back };
    }),
    quiz: lines(value.quiz).map((row) => {
      const [question = "", options = "", answer = "", explanation = ""] = row
        .split("|")
        .map((item) => item.trim());
      return {
        question,
        options: options
          .split(";")
          .map((item) => item.trim())
          .filter(Boolean),
        answer,
        explanation,
      };
    }),
    teacherReviewNote: value.teacherReviewNote.trim(),
  });
}

function getStatusBadge(status: "DRAFT" | "PUBLISHED") {
  return status === "PUBLISHED" ? (
    <StatusBadge status="active">Published</StatusBadge>
  ) : (
    <StatusBadge status="pending">Draft</StatusBadge>
  );
}

export function SmartNotesEditor({
  courseId,
  courseTitle,
  sessions,
  initialSmartNotes,
}: SmartNotesEditorProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(initialSmartNotes[0]?.id ?? "");
  const [title, setTitle] = useState(`${courseTitle} Smart Notes`);
  const [sourceText, setSourceText] = useState("");
  const [sessionId, setSessionId] = useState(COURSE_LEVEL_VALUE);
  const [editableText, setEditableText] = useState<EditableText>(() =>
    contentToEditableText(
      initialSmartNotes[0]?.content ?? {
        summary: "",
        keyTakeaways: [],
        importantTerms: [],
        vocabulary: [],
        commonMistakes: [],
        homeworkRecap: "",
        fiveMinuteRevision: [],
        flashcards: [],
        quiz: [],
        teacherReviewNote: "",
      }
    )
  );
  const [editedTitle, setEditedTitle] = useState(initialSmartNotes[0]?.title ?? "");
  const [isGenerating, startGenerateTransition] = useTransition();
  const [isSaving, startSaveTransition] = useTransition();
  const [isPublishing, startPublishTransition] = useTransition();

  const selectedNote = useMemo(
    () => initialSmartNotes.find((note) => note.id === selectedId) ?? initialSmartNotes[0],
    [initialSmartNotes, selectedId]
  );

  useEffect(() => {
    if (!selectedNote) return;
    setSelectedId(selectedNote.id);
    setEditedTitle(selectedNote.title);
    setEditableText(contentToEditableText(selectedNote.content));
  }, [selectedNote]);

  function updateField(field: keyof EditableText, value: string) {
    setEditableText((current) => ({ ...current, [field]: value }));
  }

  function handleGenerate() {
    startGenerateTransition(async () => {
      const result = await generateSmartNoteAction({
        courseId,
        sessionId: sessionId === COURSE_LEVEL_VALUE ? "" : sessionId,
        title,
        sourceText,
      });

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      toast.success("Smart Notes generated as a teacher-reviewed draft.");
      if (result.smartNoteId) setSelectedId(result.smartNoteId);
      setSourceText("");
      router.refresh();
    });
  }

  function handleSave() {
    if (!selectedNote) return;
    const content = editableTextToContent(editableText);

    startSaveTransition(async () => {
      const result = await saveSmartNoteEditsAction({
        smartNoteId: selectedNote.id,
        title: editedTitle,
        content,
      });

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      toast.success("Smart Notes saved.");
      router.refresh();
    });
  }

  function handlePublish() {
    if (!selectedNote) return;

    startPublishTransition(async () => {
      const action =
        selectedNote.status === "PUBLISHED"
          ? unpublishSmartNoteAction
          : publishSmartNoteAction;
      const result = await action(selectedNote.id);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      toast.success(
        selectedNote.status === "PUBLISHED"
          ? "Smart Notes unpublished."
          : "Smart Notes published to enrolled students."
      );
      router.refresh();
    });
  }

  const previewContent = editableTextToContent(editableText);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-primary/10 bg-white/90 p-5 shadow-sm shadow-primary/5">
          <div className="mb-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-primary">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-serif text-xl font-bold text-primary">
                Generate Smart Notes
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Paste class notes, transcript, or a lesson summary. AI will
                structure it into student-friendly revision material.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="smart-note-title">Title</Label>
              <Input
                id="smart-note-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Lesson 4 revision notes"
              />
            </div>

            <div className="space-y-2">
              <Label>Attach to</Label>
              <Select value={sessionId} onValueChange={setSessionId}>
                <SelectTrigger className="w-full rounded-xl bg-white">
                  <SelectValue placeholder="Course level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={COURSE_LEVEL_VALUE}>
                    Course-level notes
                  </SelectItem>
                  {sessions.map((session) => (
                    <SelectItem key={session.id} value={session.id}>
                      {session.title} - {format(new Date(session.scheduledStart), "MMM d")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="smart-note-source">Source notes</Label>
              <Textarea
                id="smart-note-source"
                value={sourceText}
                onChange={(event) => setSourceText(event.target.value)}
                placeholder="Paste only the teacher-approved class material here..."
                className="min-h-44 rounded-2xl bg-white"
              />
              <p className="text-xs leading-5 text-muted-foreground">
                AI must only use this source. Please review all output before
                publishing to students.
              </p>
            </div>

            <Button
              type="button"
              className="w-full"
              disabled={isGenerating || title.trim().length < 3 || sourceText.trim().length < 20}
              onClick={handleGenerate}
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Generate Smart Notes
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm shadow-primary/5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-primary">
                Drafts and Published Notes
              </h3>
              <p className="text-sm text-muted-foreground">
                Students only see published notes.
              </p>
            </div>
            <BookOpenCheck className="h-5 w-5 text-accent" />
          </div>

          {initialSmartNotes.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-5 w-5" />}
              title="No Smart Notes yet"
              description="Generate a teacher-reviewed draft from your lesson material."
              className="min-h-[180px]"
            />
          ) : (
            <div className="space-y-2">
              {initialSmartNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setSelectedId(note.id)}
                  className={`w-full rounded-2xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    selectedNote?.id === note.id
                      ? "border-primary/30 bg-primary/5"
                      : "border-border/80 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-primary">{note.title}</p>
                    {getStatusBadge(note.status)}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {note.sessionTitle || "Course-level"} - Updated{" "}
                    {format(new Date(note.updatedAt), "MMM d")}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="space-y-5">
        {!selectedNote ? (
          <section className="rounded-2xl border border-dashed border-accent/40 bg-accent/5 p-8">
            <EmptyState
              icon={<Sparkles className="h-5 w-5" />}
              title="Generate a Smart Note"
              description="Once generated, you can edit each section and publish it for enrolled students."
              className="min-h-[220px]"
            />
          </section>
        ) : (
          <>
            <section className="rounded-2xl border border-primary/10 bg-white/90 p-5 shadow-sm shadow-primary/5">
              <div className="flex flex-col gap-3 border-b border-border/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {getStatusBadge(selectedNote.status)}
                    <span className="text-xs font-medium text-muted-foreground">
                      {selectedNote.sessionTitle || "Course-level Smart Note"}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-primary">
                    Teacher Review
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Edit the generated study material before students can see it.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSave}
                    disabled={isSaving || editedTitle.trim().length < 3}
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <PencilLine className="h-4 w-4" />
                    )}
                    Save Edits
                  </Button>
                  <Button
                    type="button"
                    onClick={handlePublish}
                    disabled={isPublishing}
                    variant={selectedNote.status === "PUBLISHED" ? "outline" : "default"}
                  >
                    {isPublishing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : selectedNote.status === "PUBLISHED" ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {selectedNote.status === "PUBLISHED"
                      ? "Unpublish"
                      : "Publish to Students"}
                  </Button>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-smart-note-title">Published title</Label>
                  <Input
                    id="edit-smart-note-title"
                    value={editedTitle}
                    onChange={(event) => setEditedTitle(event.target.value)}
                    className="bg-white"
                  />
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <Field
                    id="summary"
                    label="Class summary"
                    value={editableText.summary}
                    onChange={(value) => updateField("summary", value)}
                    className="lg:col-span-2"
                  />
                  <Field
                    id="keyTakeaways"
                    label="Key takeaways"
                    hint="One takeaway per line"
                    value={editableText.keyTakeaways}
                    onChange={(value) => updateField("keyTakeaways", value)}
                  />
                  <Field
                    id="fiveMinuteRevision"
                    label="5-minute revision"
                    hint="One revision point per line"
                    value={editableText.fiveMinuteRevision}
                    onChange={(value) => updateField("fiveMinuteRevision", value)}
                  />
                  <Field
                    id="importantTerms"
                    label="Important terms"
                    hint="term | meaning"
                    value={editableText.importantTerms}
                    onChange={(value) => updateField("importantTerms", value)}
                  />
                  <Field
                    id="vocabulary"
                    label="Arabic vocabulary"
                    hint="word | meaning | example"
                    value={editableText.vocabulary}
                    onChange={(value) => updateField("vocabulary", value)}
                  />
                  <Field
                    id="commonMistakes"
                    label="Common mistakes"
                    hint="One mistake per line"
                    value={editableText.commonMistakes}
                    onChange={(value) => updateField("commonMistakes", value)}
                  />
                  <Field
                    id="homeworkRecap"
                    label="Homework recap"
                    value={editableText.homeworkRecap}
                    onChange={(value) => updateField("homeworkRecap", value)}
                  />
                  <Field
                    id="flashcards"
                    label="Flashcards"
                    hint="front | back"
                    value={editableText.flashcards}
                    onChange={(value) => updateField("flashcards", value)}
                  />
                  <Field
                    id="quiz"
                    label="Quiz"
                    hint="question | option 1; option 2; option 3; option 4 | answer | explanation"
                    value={editableText.quiz}
                    onChange={(value) => updateField("quiz", value)}
                  />
                  <Field
                    id="teacherReviewNote"
                    label="Teacher review note"
                    value={editableText.teacherReviewNote}
                    onChange={(value) => updateField("teacherReviewNote", value)}
                    className="lg:col-span-2"
                  />
                </div>
              </div>
            </section>

            <SmartNotesViewer
              title={editedTitle}
              content={previewContent}
              sessionTitle={selectedNote.sessionTitle}
              updatedAt={selectedNote.updatedAt}
              compact
            />
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  hint,
  value,
  onChange,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={`smart-note-${id}`}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <Textarea
        id={`smart-note-${id}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-28 rounded-2xl bg-white"
      />
    </div>
  );
}
