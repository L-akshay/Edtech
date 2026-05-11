"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, Clock } from "lucide-react";
import { gradeSubmission } from "@/app/(dashboard)/teacher/homework/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { getSafeUrl } from "@/lib/url-validation";

interface Submission {
  id: string;
  student: { name: string; email: string };
  content: string;
  fileUrl: string | null;
  submittedAt: Date;
  grade: string | null;
  feedback: string | null;
}

interface GradingPanelProps {
  submissions: Submission[];
}

export function GradingPanel({ submissions }: GradingPanelProps) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const graded = submissions.filter((s) => s.grade !== null);
  const ungraded = submissions.filter((s) => s.grade === null);

  async function handleGrade(submissionId: string) {
    setErrorMessage("");
    setPendingId(submissionId);
    try {
      const result = await gradeSubmission(submissionId, {
        grade: gradeInput.trim() || undefined,
        feedback: feedbackInput.trim() || undefined,
      });
      if (result.success) {
        setExpandedId(null);
        setGradeInput("");
        setFeedbackInput("");
        router.refresh();
      } else if (result.error) {
        setErrorMessage(result.error);
      }
    } catch {
      setErrorMessage("Could not save the grade. Please try again.");
    } finally {
      setPendingId(null);
    }
  }

  function openSubmission(submission: Submission) {
    setExpandedId(submission.id);
    setGradeInput(submission.grade ?? "");
    setFeedbackInput(submission.feedback ?? "");
    setErrorMessage("");
  }

  return (
    <div className="space-y-6">
      {errorMessage ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}

      {ungraded.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-amber-500" />
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Needs Grading ({ungraded.length})
            </h4>
          </div>
          <div className="space-y-3">
            {ungraded.map((submission) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                expanded={expandedId === submission.id}
                onToggle={() => openSubmission(submission)}
                gradeInput={gradeInput}
                feedbackInput={feedbackInput}
                onGradeChange={setGradeInput}
                onFeedbackChange={setFeedbackInput}
                onSave={() => handleGrade(submission.id)}
                pending={pendingId === submission.id}
              />
            ))}
          </div>
        </div>
      )}

      {ungraded.length === 0 && submissions.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 dark:bg-green-950/20 rounded-lg p-3">
          <CheckCircle2 className="h-4 w-4" />
          All submissions have been graded.
        </div>
      )}

      {submissions.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8">
          No submissions yet.
        </p>
      )}

      {graded.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Graded ({graded.length})
            </h4>
          </div>
          <div className="space-y-3">
            {graded.map((submission) => (
              <SubmissionCard
                key={submission.id}
                submission={submission}
                expanded={expandedId === submission.id}
                onToggle={() => openSubmission(submission)}
                gradeInput={gradeInput}
                feedbackInput={feedbackInput}
                onGradeChange={setGradeInput}
                onFeedbackChange={setFeedbackInput}
                onSave={() => handleGrade(submission.id)}
                pending={pendingId === submission.id}
                isRegrade
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SubmissionCard({
  submission,
  expanded,
  onToggle,
  gradeInput,
  feedbackInput,
  onGradeChange,
  onFeedbackChange,
  onSave,
  pending,
  isRegrade,
}: {
  submission: Submission;
  expanded: boolean;
  onToggle: () => void;
  gradeInput: string;
  feedbackInput: string;
  onGradeChange: (v: string) => void;
  onFeedbackChange: (v: string) => void;
  onSave: () => void;
  pending: boolean;
  isRegrade?: boolean;
}) {
  const safeFileUrl = getSafeUrl(submission.fileUrl);

  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggle}
              className="font-medium text-sm hover:underline text-left"
            >
              {submission.student.name}
            </button>
            {submission.grade ? (
              <Badge variant="secondary" className="text-xs">
                Grade: {submission.grade}
              </Badge>
            ) : (
              <Badge variant="outline" className="text-xs text-amber-600 border-amber-200">
                Ungraded
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {new Date(submission.submittedAt).toLocaleDateString()}
          </p>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="p-4 pt-2 space-y-4">
          <div className="rounded-md bg-muted/30 p-3 text-sm">
            <p className="font-medium text-xs text-muted-foreground mb-1">Submission:</p>
            <p className="whitespace-pre-wrap">{submission.content}</p>
          </div>

          {safeFileUrl ? (
            <a
              href={safeFileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary underline"
            >
              View attached file
            </a>
          ) : submission.fileUrl ? (
            <p className="text-sm text-muted-foreground">
              Attachment link unavailable.
            </p>
          ) : null}

          <div className="space-y-3 border-t pt-3">
            <div>
              <label className="text-sm font-medium">Grade</label>
              <Input
                value={gradeInput}
                onChange={(e) => onGradeChange(e.target.value)}
                placeholder="e.g. A, 85%, Excellent"
                disabled={pending}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Feedback</label>
              <Textarea
                value={feedbackInput}
                onChange={(e) => onFeedbackChange(e.target.value)}
                placeholder="Provide feedback to the student..."
                rows={3}
                disabled={pending}
              />
            </div>
            <Button
              onClick={onSave}
              className="btn-dark"
              disabled={pending || (!isRegrade && !gradeInput.trim() && !feedbackInput.trim())}
            >
              {pending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isRegrade ? "Update grade" : "Submit grade"}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
