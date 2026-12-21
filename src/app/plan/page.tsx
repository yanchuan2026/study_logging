"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  Clock,
  Droplets,
  Plus,
  Search,
  Waves,
} from "lucide-react";
import { GlassPanel } from "@/components/glass-panel";
import {
  ParticleField,
  type ParticleFieldHandle,
} from "@/components/particle-field";
import {
  usePlans,
  type PlanTask,
  type TaskStatus,
} from "@/hooks/use-plans";
import { cn } from "@/lib/utils";

type TideView = "all" | "week" | "month" | "done" | "overdue";
type FormMode = "view" | "create" | "edit";

const VIEW_ITEMS: { id: TideView; label: string }[] = [
  { id: "all", label: "全部航标" },
  { id: "week", label: "本周航程" },
  { id: "month", label: "月度潮汐" },
  { id: "done", label: "目标遗迹" },
  { id: "overdue", label: "已沉没" },
];

const STATUS_META: Record<TaskStatus, { label: string; className: string }> = {
  done: { label: "已点亮", className: "text-[#E3B65C]" },
  pending: { label: "待启程", className: "text-[#B5E3E0]" },
  overdue: { label: "海草渐生", className: "text-[#9FE1CB]" },
};

const PATH_POSITIONS = [
  { x: 50, y: 78, scale: 1 },
  { x: 44, y: 64, scale: 0.94 },
  { x: 56, y: 52, scale: 0.88 },
  { x: 48, y: 41, scale: 0.82 },
  { x: 53, y: 31, scale: 0.76 },
  { x: 47, y: 22, scale: 0.7 },
  { x: 52, y: 14, scale: 0.64 },
  { x: 49, y: 7, scale: 0.58 },
];

const WEEK_LABELS = ["一", "二", "三", "四", "五", "六", "日"];

function toISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(iso: string) {
  return new Date(`${iso}T00:00:00`);
}

function formatDate(iso: string) {
  const date = parseDate(iso);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function startOfWeek(date: Date) {
  const result = new Date(date);
  const day = result.getDay() || 7;
  result.setDate(result.getDate() - day + 1);
  result.setHours(0, 0, 0, 0);
  return result;
}

function isSameWeek(iso: string) {
  const date = parseDate(iso);
  const monday = startOfWeek(new Date());
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 7);
  return date >= monday && date < sunday;
}

function isSameMonth(iso: string) {
  const date = parseDate(iso);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

function matchesTask(task: PlanTask, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return [task.title, task.note].some((text) =>
    text.toLowerCase().includes(needle),
  );
}

export default function TideRuinsPage() {
  const { tasks, createTask, updateTask } = usePlans();
  const [view, setView] = useState<TideView>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [formMode, setFormMode] = useState<FormMode>("view");
  const [form, setForm] = useState<{
    title: string;
    date: string;
    duration: number;
    status: TaskStatus;
    note: string;
  }>({
    title: "",
    date: toISODate(new Date()),
    duration: 30,
    status: "pending",
    note: "",
  });
  const [dragging, setDragging] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);
  const [dragOverDay, setDragOverDay] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const particleRef = useRef<ParticleFieldHandle>(null);
  const initializedRef = useRef(false);

  const counts = useMemo(() => {
    const result: Record<TideView, number> = {
      all: tasks.length,
      week: 0,
      month: 0,
      done: 0,
      overdue: 0,
    };

    for (const task of tasks) {
      if (isSameWeek(task.date)) {
        result.week += 1;
      }
      if (isSameMonth(task.date)) {
        result.month += 1;
      }
      if (task.status === "done") {
        result.done += 1;
      }
      if (task.status === "overdue") {
        result.overdue += 1;
      }
    }

    return result;
  }, [tasks]);

  const categoryTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (view === "all") {
        return true;
      }
      if (view === "week") {
        return isSameWeek(task.date);
      }
      if (view === "month") {
        return isSameMonth(task.date);
      }
      return task.status === view;
    });
  }, [tasks, view]);

  const pathTasks = useMemo(() => {
    return [...categoryTasks]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 8);
  }, [categoryTasks]);

  const matches = useMemo(
    () => pathTasks.map((task) => matchesTask(task, query)),
    [pathTasks, query],
  );

  const selected =
    categoryTasks.find((task) => task.id === selectedId) ?? categoryTasks[0];

  const weekDays = useMemo(() => {
    const monday = startOfWeek(new Date());
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return date;
    });
  }, []);

  const doneCount = useMemo(
    () => tasks.filter((task) => task.status === "done").length,
    [tasks],
  );

  const streak = useMemo(() => {
    const doneDates = new Set(
      tasks
        .filter((task) => task.status === "done")
        .map((task) => task.date),
    );
    let count = 0;
    const cursor = new Date();
    while (doneDates.has(toISODate(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [tasks]);

  const focusSearch = useCallback(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!initializedRef.current && tasks.length > 0) {
      initializedRef.current = true;
      const firstActive = tasks.find((task) => task.status !== "done");
      setSelectedId((firstActive ?? tasks[0]).id);
    }
  }, [tasks]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        focusSearch();
      }

      if (event.key === "Escape") {
        setFormMode("view");
        setQuery("");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusSearch]);

  useEffect(() => {
    if (!dragging) {
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      setDragging((current) =>
        current
          ? { ...current, x: event.clientX, y: event.clientY }
          : current,
      );
      const cell = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest("[data-day]") as HTMLElement | null;
      setDragOverDay(cell?.dataset.day ?? null);
    };

    const onPointerUp = (event: PointerEvent) => {
      const cell = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest("[data-day]") as HTMLElement | null;
      const targetDate = cell?.dataset.day ?? null;
      if (targetDate && dragging.id) {
        updateTask(dragging.id, { date: targetDate });
      }
      setDragging(null);
      setDragOverDay(null);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [dragging, updateTask]);

  const openCreate = () => {
    setForm({
      title: "",
      date: toISODate(new Date()),
      duration: 30,
      status: "pending",
      note: "",
    });
    setFormMode("create");
  };

  const openEdit = () => {
    if (!selected) {
      return;
    }
    setForm({
      title: selected.title,
      date: selected.date,
      duration: selected.duration,
      status: selected.status,
      note: selected.note,
    });
    setFormMode("edit");
  };

  const saveForm = () => {
    if (formMode === "create") {
      const task = createTask(form);
      setSelectedId(task.id);
    } else if (formMode === "edit" && selected) {
      updateTask(selected.id, form);
    }
    setFormMode("view");
  };

  const completeTask = () => {
    if (!selected || selected.status === "done") {
      return;
    }

    updateTask(selected.id, { status: "done" });
    const node = document.querySelector<HTMLElement>(
      `[data-task-node="${selected.id}"]`,
    );
    const rect = node?.getBoundingClientRect();
    if (rect) {
      particleRef.current?.burst({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    }
  };

  const nodeStyle = (
    task: PlanTask,
    index: number,
    isSelected: boolean,
  ) => {
    const position = PATH_POSITIONS[index % PATH_POSITIONS.length];
    const done = task.status === "done";
    const size = 22 * position.scale;
    const matchGlow =
      query.trim() && matches[index]
        ? ", 0 0 10px rgba(159, 225, 203, 0.35)"
        : "";

    return {
      width: size,
      height: size,
      left: `${position.x}%`,
      top: `${position.y}%`,
      background: done ? "#E3B65C" : "rgba(12, 43, 42, 0.72)",
      borderColor: done ? "#F0D488" : "rgba(214, 245, 238, 0.55)",
      boxShadow: `${
        done
          ? "0 0 14px 2px rgba(227, 182, 92, 0.5)"
          : "0 0 0 1px rgba(214, 245, 238, 0.12)"
      }${isSelected ? ", 0 0 0 3px rgba(214, 245, 238, 0.45)" : ""}${matchGlow}`,
    };
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-[#eaf4f2]">
      <div
        className="fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          backgroundImage: "url('/sea-bg-clean.png')",
          backgroundSize: "cover",
          backgroundPosition: "center 55%",
          backgroundRepeat: "no-repeat",
        }}
      />

      <ParticleField
        ref={particleRef}
        colors={["#9FE1CB", "#B5E3E0"]}
        burstColors={["#B5E3E0", "#9FE1CB"]}
        desktopCount={36}
        mobileCount={20}
        minSpeed={5}
        maxSpeed={10}
        hoverSelector=".glass-task"
      />

      <div className="relative z-[3] flex min-h-screen flex-col px-4 pb-48 pt-5 sm:px-6 lg:px-8">
        <header className="mx-auto w-full max-w-[1480px]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <GlassPanel
                variant="sea"
                pill
                className="inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.24em]"
              >
                <Waves className="size-3.5 text-[#e3b65c]" strokeWidth={1.8} />
                言川
              </GlassPanel>

              <h1 className="mt-3 font-display text-xl font-semibold tracking-[0.14em] text-[#eef6f4] drop-shadow-[0_2px_10px_rgba(4,22,24,0.66)] sm:text-2xl">
                潮汐遗迹 · 学习计划
              </h1>
              <p className="mt-1.5 max-w-md text-xs leading-5 text-[#cce6e0]/90 drop-shadow-[0_1px_6px_rgba(4,22,24,0.62)]">
                学习任务不是列表，而是沉在海底石路上的一枚枚符石。
              </p>
            </div>

            <GlassPanel
              as={Link}
              href="/"
              variant="sea"
              pill
              className="inline-flex h-9 shrink-0 items-center gap-2 px-4 text-xs font-semibold"
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.8} />
              返回浮空岛
            </GlassPanel>
          </div>
        </header>

        <div className="mx-auto mt-6 w-full max-w-[1480px] flex-1">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[190px_minmax(0,1fr)_270px]">
            <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {VIEW_ITEMS.map((item) => (
                <GlassPanel
                  key={item.id}
                  as="button"
                  type="button"
                  variant="sea"
                  selected={view === item.id}
                  pill
                  onClick={() => setView(item.id)}
                  className="flex shrink-0 items-center gap-2 px-3.5 py-2 text-xs"
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-[#b5e3e0]">
                    {counts[item.id]}
                  </span>
                </GlassPanel>
              ))}
            </div>

            <GlassPanel
              as="aside"
              variant="sea"
              className="hidden px-3 py-3 lg:block"
            >
              <p className="px-2 pb-2 text-[10px] tracking-[0.22em] text-[#b5e3e0]">
                潮汐历
              </p>
              <div className="space-y-2">
                {VIEW_ITEMS.map((item) => (
                  <GlassPanel
                    key={item.id}
                    as="button"
                    type="button"
                    variant="sea"
                    selected={view === item.id}
                    onClick={() => setView(item.id)}
                    className="block w-full px-3 py-2.5 text-left text-sm"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate",
                          view === item.id
                            ? "text-[#eef6f4]"
                            : "text-[#cce6e0]/85",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="text-[10px] text-[#b5e3e0]">
                        {counts[item.id]}
                      </span>
                    </span>
                  </GlassPanel>
                ))}
              </div>
            </GlassPanel>

            <section className="min-w-0">
              <div className="mb-2 flex items-end justify-between">
                <h2 className="font-display text-base font-semibold tracking-[0.18em] text-[#eef6f4]/90">
                  遗迹航路
                </h2>
                <span className="text-[10px] tracking-[0.16em] text-[#b5e3e0]/90">
                  {pathTasks.length} 枚符石
                </span>
              </div>

              {pathTasks.length === 0 ? (
                <GlassPanel
                  variant="sea"
                  className="px-5 py-14 text-center text-sm text-[#cce6e0]/75"
                >
                  这片海域尚无航标，去刻下第一枚任务符石吧。
                </GlassPanel>
              ) : (
                <div className="relative mx-auto h-[min(58vh,540px)] w-full max-w-3xl">
                  <svg
                    className="absolute inset-0 h-full w-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {pathTasks.slice(0, -1).map((task, index) => {
                      const start =
                        PATH_POSITIONS[index % PATH_POSITIONS.length];
                      const end =
                        PATH_POSITIONS[
                          (index + 1) % PATH_POSITIONS.length
                        ];
                      const bothMatch = matches[index] && matches[index + 1];
                      const lit = task.status === "done";

                      return (
                        <line
                          key={`${task.id}-${index}`}
                          x1={start.x}
                          y1={start.y}
                          x2={end.x}
                          y2={end.y}
                          stroke={
                            lit
                              ? "#E3B65C"
                              : "rgba(214, 245, 238, 0.38)"
                          }
                          strokeWidth={lit ? 1.5 : 1}
                          vectorEffect="non-scaling-stroke"
                          opacity={bothMatch ? (lit ? 0.9 : 0.4) : 0.08}
                          style={{
                            transition:
                              "stroke 600ms ease, opacity 600ms ease",
                          }}
                        />
                      );
                    })}
                  </svg>

                  {pathTasks.map((task, index) => {
                    const isSelected = selected?.id === task.id;
                    const dimmed = query.trim() && !matches[index];
                    const position =
                      PATH_POSITIONS[index % PATH_POSITIONS.length];
                    const size = 22 * position.scale;

                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "absolute z-10",
                          dimmed && "pointer-events-none opacity-20",
                        )}
                        style={{
                          left: `${position.x}%`,
                          top: `${position.y}%`,
                          transform: "translate(-50%, -50%)",
                        }}
                      >
                        <button
                          type="button"
                          data-task-node={task.id}
                          aria-label={task.title}
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedId(task.id);
                            setFormMode("view");
                          }}
                          className="block rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-[#d6f5ee]/70"
                          style={{
                            ...nodeStyle(task, index, isSelected),
                            transform: `scale(${isSelected ? 1.15 : 1})`,
                            transition:
                              "background-color 600ms ease, border-color 600ms ease, box-shadow 300ms ease, transform 200ms ease",
                          }}
                        />
                        {task.status === "overdue" && (
                          <svg
                            viewBox="0 0 28 28"
                            aria-hidden="true"
                            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#7fd8c0]"
                            style={{
                              width: size * 2.3,
                              height: size * 2.3,
                            }}
                          >
                            <g
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            >
                              <path d="M6 28 C6 22 8 19 8 13" />
                              <path d="M14 28 C14 20 16 17 16 10" />
                              <path d="M22 28 C22 23 24 20 24 15" />
                            </g>
                          </svg>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <aside className="space-y-4">
              <GlassPanel variant="sea" bright className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] tracking-[0.22em] text-[#b5e3e0]">
                      航行进度
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold text-[#eef6f4]">
                      {doneCount}
                      <span className="ml-1 text-base text-[#cce6e0]/60">
                        / {tasks.length}
                      </span>
                    </p>
                    <p className="mt-1 text-[10px] text-[#cce6e0]/70">
                      连续 {streak} 天
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="刻下符石"
                    onClick={openCreate}
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e3b65c]/40 bg-[#e3b65c]/10 text-[#e3b65c] transition hover:border-[#e3b65c]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6f5ee]/70"
                  >
                    <Plus className="size-4" strokeWidth={1.8} />
                  </button>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e3b65c]/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9fe1cb] to-[#e3b65c] transition-[width] duration-500 ease-out"
                    style={{
                      width: `${tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-[#cce6e0]/60">
                  水位随完成而上升
                </p>
              </GlassPanel>

              <GlassPanel variant="sea" bright className="p-5">
                {formMode === "create" || formMode === "edit" ? (
                  <>
                    <p className="text-[10px] tracking-[0.22em] text-[#b5e3e0]">
                      {formMode === "create" ? "刻下符石" : "重新规划"}
                    </p>

                    <label className="mt-4 block">
                      <span className="text-[10px] tracking-[0.16em] text-[#b5e3e0]/90">
                        任务之名
                      </span>
                      <input
                        value={form.title}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            title: event.target.value,
                          }))
                        }
                        placeholder="给这枚符石刻下名字"
                        className="mt-1.5 w-full rounded-xl border border-[#9fe1cb]/25 bg-[#0b2b2a]/55 px-3 py-2 text-sm text-[#eaf4f2] outline-none placeholder:text-[#cce6e0]/45 focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                      />
                    </label>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-[10px] tracking-[0.16em] text-[#b5e3e0]/90">
                          日期
                        </span>
                        <input
                          type="date"
                          value={form.date}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              date: event.target.value,
                            }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-[#9fe1cb]/25 bg-[#0b2b2a]/55 px-2 py-2 text-xs text-[#eaf4f2] outline-none focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[10px] tracking-[0.16em] text-[#b5e3e0]/90">
                          预计时长
                        </span>
                        <input
                          type="number"
                          min={5}
                          step={5}
                          value={form.duration}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              duration: Number(event.target.value) || 30,
                            }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-[#9fe1cb]/25 bg-[#0b2b2a]/55 px-2 py-2 text-xs text-[#eaf4f2] outline-none focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                        />
                      </label>
                    </div>

                    <label className="mt-4 block">
                      <span className="text-[10px] tracking-[0.16em] text-[#b5e3e0]/90">
                        状态
                      </span>
                      <select
                        value={form.status}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            status: event.target.value as TaskStatus,
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#9fe1cb]/25 bg-[#0b2b2a]/55 px-3 py-2 text-sm text-[#eaf4f2] outline-none focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                      >
                        <option value="pending">待启程</option>
                        <option value="done">已点亮</option>
                        <option value="overdue">海草渐生</option>
                      </select>
                    </label>

                    <label className="mt-4 block">
                      <span className="text-[10px] tracking-[0.16em] text-[#b5e3e0]/90">
                        备注
                      </span>
                      <textarea
                        value={form.note}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            note: event.target.value,
                          }))
                        }
                        rows={3}
                        placeholder="给这段航程留一句提醒……"
                        className="mt-1.5 w-full resize-none rounded-xl border border-[#9fe1cb]/25 bg-[#0b2b2a]/55 px-3 py-2 text-sm leading-6 text-[#eaf4f2] outline-none placeholder:text-[#cce6e0]/45 focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                      />
                    </label>

                    <div className="mt-5 flex gap-2">
                      <button
                        type="button"
                        onClick={saveForm}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-[#e3b65c]/40 bg-[#e3b65c]/12 text-sm font-semibold text-[#eaf4f2] transition hover:border-[#e3b65c]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6f5ee]/70"
                      >
                        {formMode === "create" ? "刻下符石" : "拨定潮汐"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormMode("view")}
                        className="rounded-full px-3 text-xs text-[#cce6e0]/60 transition hover:text-[#eaf4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6f5ee]/70"
                      >
                        收起
                      </button>
                    </div>
                  </>
                ) : selected ? (
                  <>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-[10px]",
                          STATUS_META[selected.status].className,
                        )}
                      >
                        {STATUS_META[selected.status].label}
                      </span>
                      <span className="text-[10px] text-[#cce6e0]/70">
                        {formatDate(selected.date)}
                      </span>
                    </div>

                    <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-[#eef6f4]">
                      {selected.title}
                    </h2>

                    <p className="mt-3 flex items-center gap-1.5 text-xs text-[#cce6e0]/80">
                      <Clock className="size-3.5" strokeWidth={1.8} />
                      预计 {selected.duration} 分钟
                    </p>

                    <p className="mt-3 text-xs leading-6 text-[#cce6e0]/80">
                      {selected.note || "这枚符石还没有刻下备注。"}
                    </p>

                    <button
                      type="button"
                      disabled={selected.status === "done"}
                      onClick={completeTask}
                      className={cn(
                        "mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6f5ee]/70 disabled:cursor-default",
                        selected.status === "done"
                          ? "border-[#e3b65c]/60 bg-[#e3b65c]/20 text-[#f1e4c3]"
                          : "border-[#e3b65c]/40 bg-[#e3b65c]/10 text-[#eaf4f2] hover:border-[#e3b65c]/70",
                      )}
                    >
                      <Droplets className="size-4" strokeWidth={1.8} />
                      {selected.status === "done" ? "符石已点亮" : "标记完成"}
                    </button>

                    <button
                      type="button"
                      onClick={openEdit}
                      className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#9fe1cb]/35 bg-[#9fe1cb]/10 text-sm font-semibold text-[#eaf4f2] transition hover:border-[#9fe1cb]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d6f5ee]/70"
                    >
                      <Waves className="size-4" strokeWidth={1.8} />
                      重新规划
                    </button>
                  </>
                ) : (
                  <p className="py-8 text-center text-sm text-[#cce6e0]/70">
                    沿石板路前行，点亮下一枚符石。
                  </p>
                )}
              </GlassPanel>
            </aside>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-4 z-[3] px-4 sm:px-6">
        <GlassPanel
          variant="sea"
          bright
          className="mx-auto max-w-3xl rounded-[20px] px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <Search
              className="size-4 shrink-0 text-[#b5e3e0]"
              strokeWidth={1.8}
            />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="寻路，追踪一枚符石……"
              aria-label="搜索任务"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#eef6f4] outline-none placeholder:text-[#cce6e0]/50"
            />
            <kbd className="shrink-0 rounded-md border border-[#e3b65c]/35 bg-[#b5e3e0]/10 px-1.5 py-0.5 text-[10px] text-[#e3b65c]">
              ⌘ K
            </kbd>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {weekDays.map((day, index) => {
              const iso = toISODate(day);
              const dayTasks = tasks.filter((task) => task.date === iso);
              const isDragOver = dragOverDay === iso;

              return (
                <div
                  key={iso}
                  data-day={iso}
                  className={cn(
                    "relative min-w-0 rounded-xl border border-[#d6f5ee]/10 p-1.5 transition",
                    isDragOver &&
                      "border-[#9fe1cb]/60 bg-[#9fe1cb]/10",
                  )}
                >
                  <div className="mb-1 flex items-center justify-between px-0.5 text-[9px] text-[#b5e3e0]/80">
                    <span>周{WEEK_LABELS[index]}</span>
                    <span>{day.getDate()}</span>
                  </div>

                  <div className="space-y-1">
                    {dayTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        data-task={task.id}
                        onPointerDown={(event) => {
                          event.preventDefault();
                          setDragging({
                            id: task.id,
                            x: event.clientX,
                            y: event.clientY,
                          });
                        }}
                        className={cn(
                          "glass-task block w-full rounded-lg px-2 py-1 text-left text-[10px] text-[#eaf4f2]",
                          task.status === "done" && "text-[#e3b65c]",
                          task.status === "overdue" && "text-[#9fe1cb]/85",
                          dragging?.id === task.id && "opacity-40",
                        )}
                      >
                        <span className="block truncate">{task.title}</span>
                      </button>
                    ))}
                    {dayTasks.length === 0 && (
                      <div className="h-5 rounded-md bg-white/[0.02]" />
                    )}
                  </div>

                  {isDragOver && (
                    <span className="pointer-events-none absolute inset-0 animate-pulse rounded-xl bg-[#9fe1cb]/10" />
                  )}
                </div>
              );
            })}
          </div>
        </GlassPanel>
      </div>

      {dragging && (
        <div
          className="pointer-events-none fixed z-[4]"
          style={{
            left: dragging.x,
            top: dragging.y,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div className="glass-task rounded-lg px-3 py-1.5 text-xs text-[#eaf4f2]">
            {tasks.find((task) => task.id === dragging.id)?.title ?? ""}
          </div>
        </div>
      )}
    </div>
  );
}
