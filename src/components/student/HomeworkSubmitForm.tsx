"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { submitHomework } from "@/app/(dashboard)/student/homework/actions";
import { isValidSafeUrl } from "@/lib/url-validation";

interface HomeworkSubmitFormProps {
  homeworkId: string;
  dueDate: string; // ISO
  existingContent?: string;
  existingFileUrl?: string;
}

export function HomeworkSubmitForm({
  homeworkId,
  dueDate,
  existingContent = "",
  existingFileUrl = "",
}: HomeworkSubmitFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [content, setContent] = useState(existingContent);
  const [fileUrl, setFileUrl] = useState(existingFileUrl);

  const isPastDue = new Date() > new Date(dueDate);
  const isUpdate = !!existingContent;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!content.trim()) {
      toast.error("Please write your submission before submitting.");
      return;
    }

    if (fileUrl.trim() && !isValidSafeUrl(fileUrl)) {
      toast.error("Attachment URL must be a safe https link.");
      return;
    }

    startTransition(async () => {
      const result = await submitHomework({ homeworkId, content, fileUrl });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(isUpdate ? "Submission updated!" : "Homework submitted!");
      router.refresh();
    });
  }

  if (isPastDue && !isUpdate) {
    return (
      <p className="text-sm text-muted-foreground italic">
        The due date has passed. Submissions are no longer accepted.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <label className="text-sm font-medium">
          {isUpdate ? "Update your submission" : "Your submission"}
        </label>
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your answer or notes here..."
          className="min-h-[100px]"
          disabled={pending}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-muted-foreground">
          Attachment URL (optional)
        </label>
        <Input
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          placeholder="https://drive.google.com/..."
          disabled={pending}
          type="url"
        />
      </div>

      <Button type="submit" size="sm" className="btn-dark" disabled={pending}>
        {pending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Send className="mr-2 h-4 w-4" />
        )}
        {isUpdate ? "Update Submission" : "Submit Homework"}
      </Button>
    </form>
  );
}
