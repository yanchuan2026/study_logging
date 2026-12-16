"use client";

import { useActionState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { continueFollowupAction } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/types";

export function FollowupForm({
  sessionId,
  logId,
}: {
  sessionId: string;
  logId: string;
}) {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(continueFollowupAction, {});

  return (
    <form action={formAction} className="mt-3">
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="logId" value={logId} />
      {state.error && (
        <p className="mb-2 text-xs text-coral">{state.error}</p>
      )}
      <div className="flex items-end gap-2 rounded-2xl border border-line/45 bg-paper/70 p-2 focus-within:border-sky/70">
        <Textarea
          name="answer"
          required
          className="min-h-14 resize-none border-0 bg-transparent px-2 py-2 text-sm focus:ring-0"
          placeholder="用自己的话回答这个问题……"
        />
        <Button
          type="submit"
          size="icon"
          className="mb-0.5 shrink-0"
          disabled={pending}
          aria-label="发送回答"
        >
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
        </Button>
      </div>
    </form>
  );
}
