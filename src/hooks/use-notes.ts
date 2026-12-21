"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const NOTE_CATEGORIES = [
  { id: "all", label: "全部笔记" },
  { id: "course", label: "课程研习" },
  { id: "project", label: "项目复盘" },
  { id: "internship", label: "实习准备" },
  { id: "inspiration", label: "灵感碎片" },
] as const;

export type NoteCategory = Exclude<
  (typeof NOTE_CATEGORIES)[number]["id"],
  "all"
>;

export interface TreeNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  category: NoteCategory;
  createdAt: number;
  updatedAt: number;
}

export interface NoteInput {
  title: string;
  content: string;
  tags: string[];
  category: NoteCategory;
}

const STORAGE_KEY = "study-atlas.memory-tree-sea.notes.v1";

const seedNotes: TreeNote[] = [
  {
    id: "seed-course-bayes",
    title: "贝叶斯推断入门",
    content:
      "先验、似然与后验之间的关系，可以用更新信念的方式来理解。证据越强，后验越向数据倾斜。",
    tags: ["概率", "统计"],
    category: "course",
    createdAt: 1734280000000,
    updatedAt: 1734280000000,
  },
  {
    id: "seed-project-retrieval",
    title: "检索系统复盘",
    content:
      "BM25 对短查询友好，但长文档里的段落召回仍需要更细的切分与权重设计。",
    tags: ["BM25", "工程"],
    category: "project",
    createdAt: 1734300000000,
    updatedAt: 1734300000000,
  },
  {
    id: "seed-inspiration-index",
    title: "林间索引的隐喻",
    content:
      "把搜索想象成在树海间追踪萤火：输入一个词，就是点亮一条通往某片叶子的路径。",
    tags: ["交互", "隐喻"],
    category: "inspiration",
    createdAt: 1734320000000,
    updatedAt: 1734320000000,
  },
];

function readStoredNotes(): TreeNote[] {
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

    return parsed.filter(isTreeNote);
  } catch {
    return [];
  }
}

function isTreeNote(value: unknown): value is TreeNote {
  if (!value || typeof value !== "object") {
    return false;
  }

  const note = value as Partial<TreeNote>;
  return (
    typeof note.id === "string" &&
    typeof note.title === "string" &&
    typeof note.content === "string" &&
    Array.isArray(note.tags) &&
    note.tags.every((tag) => typeof tag === "string") &&
    typeof note.category === "string" &&
    typeof note.createdAt === "number" &&
    typeof note.updatedAt === "number"
  );
}

function writeStoredNotes(notes: TreeNote[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // 存储不可用时保持内存态即可，不打断页面交互。
  }
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useNotes() {
  const [notes, setNotes] = useState<TreeNote[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) {
      return;
    }
    loadedRef.current = true;

    const stored = readStoredNotes();
    setNotes(stored.length > 0 ? stored : seedNotes);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeStoredNotes(notes);
  }, [hydrated, notes]);

  const createNote = useCallback((input: NoteInput) => {
    const now = Date.now();
    const note: TreeNote = {
      id: makeId(),
      title: input.title.trim() || "未命名叶子",
      content: input.content.trim(),
      tags: input.tags,
      category: input.category,
      createdAt: now,
      updatedAt: now,
    };

    setNotes((current) => [note, ...current]);
    return note;
  }, []);

  const updateNote = useCallback((id: string, input: NoteInput) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === id
          ? {
              ...note,
              title: input.title.trim() || note.title,
              content: input.content.trim(),
              tags: input.tags,
              category: input.category,
              updatedAt: Date.now(),
            }
          : note,
      ),
    );
  }, []);

  return {
    notes,
    hydrated,
    createNote,
    updateNote,
  };
}
