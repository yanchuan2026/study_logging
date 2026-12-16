"use client";

import { useActionState, useState } from "react";
import {
  CheckCircle2,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  importPlanAction,
  updatePlanPreviewAction,
} from "@/actions/plans";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult, PlanDraft } from "@/lib/types";

type EditableStage = PlanDraft["stages"][number] & { key: number };

export function PlanEditor({
  planId,
  initialPlan,
  importedTaskId,
}: {
  planId: string;
  initialPlan: PlanDraft;
  importedTaskId: string | null;
}) {
  const [saveState, saveAction, saving] = useActionState<
    ActionResult,
    FormData
  >(updatePlanPreviewAction, {});
  const [importState, importAction, importing] = useActionState<
    ActionResult,
    FormData
  >(importPlanAction, {});
  const [title, setTitle] = useState(initialPlan.title);
  const [description, setDescription] = useState(initialPlan.description);
  const [stages, setStages] = useState<EditableStage[]>(
    initialPlan.stages.map((stage, index) => ({ ...stage, key: index + 1 })),
  );
  const [nextKey, setNextKey] = useState(initialPlan.stages.length + 1);

  function addStage() {
    setStages((items) => [
      ...items,
      {
        key: nextKey,
        title: "",
        learningGoal: "",
        completionCriteria: "",
      },
    ]);
    setNextKey((value) => value + 1);
  }

  function removeStage(key: number) {
    setStages((items) => items.filter((stage) => stage.key !== key));
  }

  function updateStage(
    key: number,
    field: "title" | "learningGoal" | "completionCriteria",
    value: string,
  ) {
    setStages((items) =>
      items.map((stage) =>
        stage.key === key ? { ...stage, [field]: value } : stage,
      ),
    );
  }

  const currentDraft: PlanDraft = {
    title,
    description,
    stages: stages.map(({ title, learningGoal, completionCriteria }) => ({
      title,
      learningGoal,
      completionCriteria,
    })),
  };

  return (
    <div className="space-y-6">
      <form action={saveAction} className="space-y-5">
        <input type="hidden" name="planId" value={planId} />
        {(saveState.error || saveState.success) && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm ${
              saveState.error
              ? "border border-coral/25 bg-coral/10 text-coral"
              : "border border-success/25 bg-success/15 text-success"
            }`}
          >
            {saveState.error || saveState.success}
          </div>
        )}
        <Card className="p-6 sm:p-8">
          <div className="grid gap-5">
            <div>
              <Label htmlFor="plan-title">计划标题</Label>
              <Input
                id="plan-title"
                name="title"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={Boolean(importedTaskId)}
              />
            </div>
            <div>
              <Label htmlFor="plan-description">总体目标</Label>
              <Textarea
                id="plan-description"
                name="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="min-h-28"
                disabled={Boolean(importedTaskId)}
              />
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          {stages.map((stage, index) => (
            <Card key={stage.key} className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-sky text-[10px] font-bold text-white">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm font-semibold text-ink">
                    第 {index + 1} 阶段
                  </p>
                </div>
                {stages.length > 1 && !importedTaskId && (
                  <button
                    type="button"
                    onClick={() => removeStage(stage.key)}
                    className="grid size-8 place-items-center rounded-full text-moss/40 hover:bg-coral/10 hover:text-coral"
                    aria-label="删除阶段"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-4">
                <div>
                  <Label htmlFor={`plan-stage-title-${stage.key}`}>
                    阶段名称
                  </Label>
                  <Input
                    id={`plan-stage-title-${stage.key}`}
                    name="stageTitle"
                    value={stage.title}
                    onChange={(event) =>
                      updateStage(stage.key, "title", event.target.value)
                    }
                    required
                    disabled={Boolean(importedTaskId)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor={`plan-stage-goal-${stage.key}`}>
                      阶段目标
                    </Label>
                    <Textarea
                      id={`plan-stage-goal-${stage.key}`}
                      name="stageGoal"
                      value={stage.learningGoal}
                      onChange={(event) =>
                        updateStage(
                          stage.key,
                          "learningGoal",
                          event.target.value,
                        )
                      }
                      className="min-h-24"
                      disabled={Boolean(importedTaskId)}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`plan-stage-criteria-${stage.key}`}>
                      完成标准
                    </Label>
                    <Textarea
                      id={`plan-stage-criteria-${stage.key}`}
                      name="stageCriteria"
                      value={stage.completionCriteria}
                      onChange={(event) =>
                        updateStage(
                          stage.key,
                          "completionCriteria",
                          event.target.value,
                        )
                      }
                      className="min-h-24"
                      disabled={Boolean(importedTaskId)}
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {!importedTaskId && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button type="button" variant="secondary" onClick={addStage}>
              <Plus className="size-4" />
              添加阶段
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              保存修改
            </Button>
          </div>
        )}
      </form>

      {!importedTaskId ? (
        <Card className="border-line/30 bg-gradient-to-br from-abyss to-sky p-6 text-white sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">
                确认后，才加入正式学习空间
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-5 text-white/45">
                导入会创建一条新的长期任务，不会覆盖已有任务和记录。
              </p>
            </div>
            <form action={importAction} className="w-full shrink-0 space-y-3 sm:w-64">
              <input type="hidden" name="planId" value={planId} />
              <input
                type="hidden"
                name="draftPlan"
                value={JSON.stringify(currentDraft)}
              />
              <Select
                name="scope"
                defaultValue="full"
                className="border-white/15 bg-white/10 text-white hover:bg-white/15"
              >
                <option value="full">导入完整计划</option>
                <option value="first">只加入第一阶段</option>
              </Select>
              {importState.error && (
                <p className="text-xs text-white/70">{importState.error}</p>
              )}
              <Button
                type="submit"
                variant="lime"
                className="w-full"
                disabled={importing}
              >
                {importing ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                加入学习空间
              </Button>
            </form>
          </div>
        </Card>
      ) : (
        <Card className="flex items-center justify-between gap-4 border-success/20 bg-success/15 p-5">
          <CheckCircle2 className="size-5 shrink-0 text-success" />
          <div>
            <p className="text-sm font-semibold text-success">这份计划已经导入</p>
            <p className="mt-1 text-xs text-moss/55">
              旧计划保留在这里，新的学习空间可以继续添加目录和笔记。
            </p>
          </div>
          <a
            href={`/tasks/${importedTaskId}`}
            className="ml-auto shrink-0 text-xs font-semibold text-sky"
          >
            打开任务
          </a>
        </Card>
      )}
    </div>
  );
}
