"use client";

import { useActionState, useState } from "react";
import { FolderTree, LoaderCircle, Save, Sparkles } from "lucide-react";
import { createStudyLogAction } from "@/actions/logs";
import { RichNoteEditor } from "@/components/forms/rich-note-editor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { ActionResult, Stage, StudyLog } from "@/lib/types";

function stageOptions(stages: Stage[]) {
  const byParent = new Map<string | null, Stage[]>();
  stages.forEach((stage) => {
    const siblings = byParent.get(stage.parentId) ?? [];
    siblings.push(stage);
    byParent.set(stage.parentId, siblings);
  });
  const result: Array<{ id: string; label: string }> = [];
  function walk(parentId: string | null, depth: number) {
    for (const stage of byParent.get(parentId) ?? []) {
      result.push({
        id: stage.id,
        label: `${"— ".repeat(depth)}${stage.title}`,
      });
      walk(stage.id, depth + 1);
    }
  }
  walk(null, 0);
  return result;
}

function noteOptions(notes: StudyLog[]) {
  const byParent = new Map<string | null, StudyLog[]>();
  notes.forEach((note) => {
    const siblings = byParent.get(note.parentId) ?? [];
    siblings.push(note);
    byParent.set(note.parentId, siblings);
  });
  const result: Array<{ id: string; label: string }> = [];
  function walk(parentId: string | null, depth: number) {
    for (const note of byParent.get(parentId) ?? []) {
      result.push({
        id: note.id,
        label: `${"— ".repeat(depth)}${note.title || "未命名笔记"}`,
      });
      walk(note.id, depth + 1);
    }
  }
  walk(null, 0);
  return result;
}

export function LogForm({
  tasks,
  stages,
  notes,
  initialTaskId,
  initialStageId,
  initialParentId,
}: {
  tasks: Array<{ id: string; title: string; status: string }>;
  stages: Stage[];
  notes: StudyLog[];
  initialTaskId?: string;
  initialStageId?: string;
  initialParentId?: string;
}) {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(createStudyLogAction, {});
  const startingTask = tasks.some((task) => task.id === initialTaskId)
    ? initialTaskId!
    : (tasks[0]?.id ?? "");
  const [taskId, setTaskId] = useState(startingTask);
  const [stageId, setStageId] = useState(initialStageId ?? "");
  const [parentId, setParentId] = useState(initialParentId ?? "");
  const taskStages = stages.filter((stage) => stage.taskId === taskId);
  const taskNotes = notes.filter((note) => note.taskId === taskId);
  const stageChoices = stageOptions(taskStages);
  const noteChoices = noteOptions(taskNotes);

  return (
    <form action={formAction} className="grid gap-6 xl:grid-cols-[1fr_280px]">
      <div className="space-y-5">
        {state.error && (
          <div className="rounded-2xl border border-coral/25 bg-coral/10 px-4 py-3 text-sm text-coral">
            {state.error}
          </div>
        )}

        <Card className="p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
            <div>
              <Label htmlFor="note-title">笔记标题</Label>
              <Input
                id="note-title"
                name="title"
                required
                maxLength={100}
                autoFocus
                placeholder="例如：BM25 的相关度计算"
                className="h-12 text-lg font-semibold"
              />
            </div>
            <div>
              <Label htmlFor="taskId">所属任务</Label>
              <Select
                id="taskId"
                name="taskId"
                value={taskId}
                onChange={(event) => {
                  setTaskId(event.target.value);
                  setStageId("");
                  setParentId("");
                }}
                required
              >
                {tasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="stageId">放在哪个目录</Label>
              <Select
                id="stageId"
                name="stageId"
                value={stageId}
                onChange={(event) => setStageId(event.target.value)}
              >
                <option value="">任务根目录</option>
                {stageChoices.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="parentId">作为哪篇笔记的子笔记</Label>
              <Select
                id="parentId"
                name="parentId"
                value={parentId}
                onChange={(event) => setParentId(event.target.value)}
              >
                <option value="">不设上级笔记</option>
                {noteChoices.map((note) => (
                  <option key={note.id} value={note.id}>
                    {note.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">笔记正文</p>
              <p className="mt-0.5 text-[11px] text-moss/45">
                文字、截图和荧光标注保存在同一篇笔记里。
              </p>
            </div>
            <span className="text-[10px] tracking-wide text-moss/30">NOTE</span>
          </div>
          <RichNoteEditor initialHtml="" initialText="" />
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-moss/45">
            保存后进入确认页；确认完成，AI 才会读取知识点并准备检验问题。
          </p>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            保存笔记
          </Button>
        </div>
      </div>

      <aside className="space-y-4">
        <Card className="bg-canvas/70 p-5">
          <FolderTree className="size-5 text-sky" />
          <h3 className="mt-4 font-display text-lg font-bold text-ink">
            目录在工作区里
          </h3>
          <p className="mt-2 text-xs leading-6 text-moss/60">
            每篇笔记都可以归入目录，也可以继续向下建立子笔记。回到任务后，会以树形结构展示。
          </p>
        </Card>
        <Card className="p-5">
          <Sparkles className="size-5 text-moss/55" />
          <h3 className="mt-4 font-display text-lg font-bold text-ink">
            先保存，再确认
          </h3>
          <p className="mt-2 text-xs leading-6 text-moss/55">
            保存不会立刻调用 AI。你可以在笔记页检查内容，确认后再生成知识框架、出题和追问。
          </p>
        </Card>
      </aside>
    </form>
  );
}
