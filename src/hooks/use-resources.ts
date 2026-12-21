"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const RESOURCE_TYPES = [
  { id: "article", label: "文章" },
  { id: "video", label: "视频" },
  { id: "project", label: "开源项目" },
] as const;

export type ResourceType = (typeof RESOURCE_TYPES)[number]["id"];

export interface SkyResource {
  id: string;
  title: string;
  type: ResourceType;
  summary: string;
  estimatedMinutes: number;
  learned: boolean;
  saved: boolean;
  createdAt: number;
}

const STORAGE_KEY = "atlas.resources.v1";

const seedResources: SkyResource[] = [
  {
    id: "sky-01",
    title: "检索排序的星辰轨迹",
    type: "article",
    summary:
      "从词频统计到 BM25，梳理相关性排序如何在搜索结果中点亮不同的路径。",
    estimatedMinutes: 18,
    learned: true,
    saved: true,
    createdAt: 1735100000000,
  },
  {
    id: "sky-02",
    title: "概率论的云上推导",
    type: "article",
    summary:
      "用先验与似然重新解释贝叶斯更新，把陌生分布拆成可追踪的云端星轨。",
    estimatedMinutes: 22,
    learned: true,
    saved: false,
    createdAt: 1735110000000,
  },
  {
    id: "sky-03",
    title: "可观测性与系统仪表",
    type: "video",
    summary:
      "一次关于指标、日志与追踪的云端巡航，看看系统如何被持续观测。",
    estimatedMinutes: 35,
    learned: false,
    saved: true,
    createdAt: 1735120000000,
  },
  {
    id: "sky-04",
    title: "微小检索内核",
    type: "project",
    summary:
      "一个可运行的轻量检索内核，把分词、倒排索引与排序放在同一片浮岛上。",
    estimatedMinutes: 60,
    learned: false,
    saved: false,
    createdAt: 1735130000000,
  },
  {
    id: "sky-05",
    title: "向量与语义的浮桥",
    type: "article",
    summary:
      "当词语变成向量，语义相似度如何在两座浮岛之间架起一条可走的浮桥。",
    estimatedMinutes: 25,
    learned: false,
    saved: false,
    createdAt: 1735140000000,
  },
  {
    id: "sky-06",
    title: "算法可视化的风痕",
    type: "video",
    summary:
      "跟随风的方向观察排序与搜索过程，让抽象的算法留下可见的轨迹。",
    estimatedMinutes: 40,
    learned: false,
    saved: true,
    createdAt: 1735150000000,
  },
  {
    id: "sky-07",
    title: "本地知识星图",
    type: "project",
    summary:
      "把散落的本地知识连成星座，收藏与学完的轨迹都会留在星图之上。",
    estimatedMinutes: 50,
    learned: true,
    saved: true,
    createdAt: 1735160000000,
  },
];

function readStoredResources(): SkyResource[] {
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

    return parsed.filter(isSkyResource);
  } catch {
    return [];
  }
}

function isSkyResource(value: unknown): value is SkyResource {
  if (!value || typeof value !== "object") {
    return false;
  }

  const resource = value as Partial<SkyResource>;
  return (
    typeof resource.id === "string" &&
    typeof resource.title === "string" &&
    typeof resource.type === "string" &&
    typeof resource.summary === "string" &&
    typeof resource.estimatedMinutes === "number" &&
    typeof resource.learned === "boolean" &&
    typeof resource.saved === "boolean" &&
    typeof resource.createdAt === "number"
  );
}

function writeStoredResources(resources: SkyResource[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resources));
  } catch {
    // 存储不可用时保持内存态。
  }
}

export type ResourcePatch = Partial<Pick<SkyResource, "learned" | "saved">>;

export function useResources() {
  const [resources, setResources] = useState<SkyResource[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) {
      return;
    }
    loadedRef.current = true;

    const stored = readStoredResources();
    setResources(stored.length > 0 ? stored : seedResources);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeStoredResources(resources);
  }, [hydrated, resources]);

  const updateResource = useCallback((id: string, patch: ResourcePatch) => {
    setResources((current) =>
      current.map((resource) =>
        resource.id === id ? { ...resource, ...patch } : resource,
      ),
    );
  }, []);

  return {
    resources,
    hydrated,
    updateResource,
  };
}
