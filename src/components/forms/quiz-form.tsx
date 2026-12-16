"use client";

import { useActionState } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { submitQuizAction } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import type { ActionResult, QuizPayload } from "@/lib/types";
import { cn } from "@/lib/utils";

export function QuizForm({
  sessionId,
  logId,
  quiz,
}: {
  sessionId: string;
  logId: string;
  quiz: QuizPayload;
}) {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(submitQuizAction, {});

  return (
    <form action={formAction} className="mt-5 space-y-5">
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="logId" value={logId} />
      {state.error && (
        <div className="rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">
          {state.error}
        </div>
      )}
      <div className="mb-4 rounded-2xl bg-canvas/65 px-4 py-3">
        <p className="text-[10px] font-semibold tracking-[0.12em] text-moss/45">
          {quiz.title}
        </p>
        <p className="mt-1 text-xs leading-5 text-moss/65">
          {quiz.introduction}
        </p>
      </div>
      {quiz.questions.map((question, questionIndex) => (
        <fieldset
          key={`${sessionId}-${questionIndex}`}
          className="rounded-2xl border border-line/35 bg-paper/55 p-4"
        >
          <legend className="max-w-full px-1 text-sm font-semibold leading-6 text-ink">
            {questionIndex + 1}. {question.question}
          </legend>
          <div className="mt-3 grid gap-2">
            {question.options.map((option, optionIndex) => (
              <label
                key={`${questionIndex}-${optionIndex}`}
                className="group flex cursor-pointer items-center gap-3 rounded-xl border border-line/30 bg-paper/80 px-3 py-2.5 text-xs text-moss/80 transition hover:border-sky/50 hover:bg-canvas/55 has-[:checked]:border-sky has-[:checked]:bg-canvas/80"
              >
                <input
                  type="radio"
                  name={`answer-${questionIndex}`}
                  value={optionIndex}
                  className="size-3.5 accent-forest"
                  required
                />
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full bg-sky/10 text-[9px] font-bold text-sky",
                    "group-has-[:checked]:bg-sky group-has-[:checked]:text-white",
                  )}
                >
                  {String.fromCharCode(65 + optionIndex)}
                </span>
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <Button type="submit" disabled={pending}>
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <CheckCircle2 className="size-4" />
        )}
        提交并查看解析
      </Button>
    </form>
  );
}
