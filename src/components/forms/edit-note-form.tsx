"use client";

import { useActionState } from "react";
import { LoaderCircle, Save, Sparkles } from "lucide-react";
import { updateStudyLogAction } from "@/actions/logs";
import { RichNoteEditor } from "@/components/forms/rich-note-editor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionResult } from "@/lib/types";

export function EditNoteForm({
  logId,
  title,
  html,
  text,
}: {
  logId: string;
  title: string;
  html: string;
  text: string;
}) {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(updateStudyLogAction, {});

  return (
    <form action={formAction} className="grid gap-6 xl:grid-cols-[1fr_260px]">
      <input type="hidden" name="logId" value={logId} />
      <div className="space-y-5">
        {state.error && (
          <div className="rounded-2xl border border-coral/25 bg-coral/10 px-4 py-3 text-sm text-coral">
            {state.error}
          </div>
        )}
        <Card className="p-5 sm:p-7">
          <Label htmlFor="title">笔记标题</Label>
          <Input
            id="title"
            name="title"
            required
            maxLength={100}
            defaultValue={title}
            className="h-12 text-lg font-semibold"
          />
        </Card>
        <Card className="p-4 sm:p-6">
          <RichNoteEditor initialHtml={html} initialText={text} />
        </Card>
        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            保存修改
          </Button>
        </div>
      </div>
      <aside>
        <Card className="p-5 xl:sticky xl:top-6">
          <Sparkles className="size-5 text-moss/55" />
          <h2 className="mt-4 font-display text-lg font-bold text-ink">
            修改会重新等待确认
          </h2>
          <p className="mt-2 text-xs leading-6 text-moss/60">
            正文变化后，旧的知识分析可能与内容不一致。因此保存修改会清空旧分析，并回到“待确认”状态。
          </p>
        </Card>
      </aside>
    </form>
  );
}
