"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type TaskStatus = "done" | "pending" | "overdue";

export interface PlanTask {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: TaskStatus;
  note: string;
  createdAt: number;
}

export interface PlanTaskInput {
  title: string;
  date: string;
  duration: number;
  status: TaskStatus;
  note: string;
}

const STORAGE_KEY = "atlas.plans.v1";

function toISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dayOffset(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toISODate(date);
}

function makeSeedTasks(): PlanTask[] {
  const now = Date.now();

  return [
    {
      id: "tide-01",
      title: "检索排序原理梳理",
      date: dayOffset(-2),
      duration: 45,
      status: "done",
      note: "把 BM25 与向量检索的差异整理成一份可复习的要点。",
      createdAt: now,
    },
    {
      id: "tide-02",
      title: "贝叶斯公式重推",
      date: dayOffset(-3),
      duration: 30,
      status: "done",
      note: "从先验、似然到后验，重新推导一次并记录边界条件。",
      createdAt: now,
    },
    {
      id: "tide-03",
      title: "倒排索引实现",
      date: dayOffset(-5),
      duration: 60,
      status: "overdue",
      note: "手写一个最小倒排索引，观察分词与合并策略的影响。",
      createdAt: now,
    },
    {
      id: "tide-04",
      title: "相关性反馈实验",
      date: dayOffset(-1),
      duration: 40,
      status: "overdue",
      note: "调整 k1 与 b 参数，记录排序结果的直观变化。",
      createdAt: now,
    },
    {
      id: "tide-05",
      title: "系统设计复习",
      date: dayOffset(0),
      duration: 50,
      status: "done",
      note: "围绕缓存、索引与一致性，整理一套可讲述的设计框架。",
      createdAt: now,
    },
    {
      id: "tide-06",
      title: "面试题模拟",
      date: dayOffset(1),
      duration: 40,
      status: "pending",
      note: "限时回答两道检索与系统题，之后回看薄弱环节。",
      createdAt: now,
    },
    {
      id: "tide-07",
      title: "项目复盘笔记",
      date: dayOffset(2),
      duration: 30,
      status: "pending",
      note: "记录本轮学习里最值得保留的三个结论与一个待验证问题。",
      createdAt: now,
    },
  ];
}

function readStoredTasks(): PlanTask[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isPlanTask);
  } catch {
    return [];
  }
}

function isPlanTask(value: unknown): value is PlanTask {
  if (!value || typeof value !== "object") {
    return false;
  }

  const task = value as Partial<PlanTask>;
  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    typeof task.date === "string" &&
    typeof task.duration === "number" &&
    (task.status === "done" ||
      task.status === "pending" ||
      task.status === "overdue") &&
    typeof task.note === "string" &&
    typeof task.createdAt === "number"
  );
}

function writeStoredTasks(tasks: PlanTask[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // 存储不可用时保持内存态。
  }
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `tide-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function usePlans() {
  const [tasks, setTasks] = useState<PlanTask[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) {
      return;
    }
    loadedRef.current = true;

    const stored = readStoredTasks();
    setTasks(stored.length > 0 ? stored : makeSeedTasks());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeStoredTasks(tasks);
  }, [hydrated, tasks]);

  const createTask = useCallback((input: PlanTaskInput) => {
    const task: PlanTask = {
      id: makeId(),
      title: input.title.trim() || "未命名符石",
      date: input.date,
      duration: input.duration,
      status: input.status,
      note: input.note.trim(),
      createdAt: Date.now(),
    };

    setTasks((current) => [task, ...current]);
    return task;
  }, []);

  const updateTask = useCallback(
    (id: string, patch: Partial<PlanTaskInput>) => {
      setTasks((current) =>
        current.map((task) =>
          task.id === id ? { ...task, ...patch } : task,
        ),
      );
    },
    [],
  );

  return {
    tasks,
    hydrated,
    createTask,
    updateTask,
  };
}
