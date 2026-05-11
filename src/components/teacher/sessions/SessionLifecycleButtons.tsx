"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Radio, Square, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  startSession,
  endSession,
  cancelSession,
} from "@/app/(dashboard)/classroom/actions";

interface SessionLifecycleButtonsProps {
  sessionId: string;
  status: string; // "SCHEDULED" | "LIVE"
}

export function SessionLifecycleButtons({
  sessionId,
  status,
}: SessionLifecycleButtonsProps) {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  async function handleStart() {
    setIsStarting(true);
    try {
      const result = await startSession(sessionId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Class started!");
      router.refresh();
    } catch {
      toast.error("Failed to start class.");
    } finally {
      setIsStarting(false);
    }
  }

  async function handleEnd() {
    setIsEnding(true);
    try {
      const result = await endSession(sessionId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Class ended and attendance recorded.");
      router.refresh();
    } catch {
      toast.error("Failed to end class.");
    } finally {
      setIsEnding(false);
    }
  }

  async function handleCancel() {
    setIsCancelling(true);
    try {
      const result = await cancelSession(sessionId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Session cancelled.");
      setCancelOpen(false);
      router.refresh();
    } catch {
      toast.error("Failed to cancel session.");
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      {status === "SCHEDULED" && (
        <>
          <Button
            size="sm"
            variant="outline"
            className="text-green-700 border-green-200 hover:bg-green-50"
            onClick={handleStart}
            disabled={isStarting}
          >
            {isStarting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Radio className="h-4 w-4" />
            )}
            <span className="sr-only">Start</span>
          </Button>

          <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:text-destructive"
              >
                <XCircle className="h-4 w-4" />
                <span className="sr-only">Cancel session</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Cancel this session?</DialogTitle>
                <DialogDescription>
                  Students will see a &ldquo;Cancelled&rdquo; screen if they
                  try to join. This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setCancelOpen(false)}
                  disabled={isCancelling}
                >
                  Keep session
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleCancel}
                  disabled={isCancelling}
                >
                  {isCancelling ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Yes, cancel
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}

      {status === "LIVE" && (
        <Button
          size="sm"
          variant="outline"
          className="text-destructive border-destructive/30 hover:bg-destructive/10"
          onClick={handleEnd}
          disabled={isEnding}
        >
          {isEnding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Square className="h-4 w-4 fill-current" />
          )}
          <span className="sr-only">End class</span>
        </Button>
      )}
    </div>
  );
}
