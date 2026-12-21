"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ArrowLeft, Feather, Leaf, Search, Tag } from "lucide-react";
import {
  ParticleField,
  type ParticleFieldHandle,
} from "@/components/particle-field";
import {
  NOTE_CATEGORIES,
  useNotes,
  type NoteCategory,
  type TreeNote,
} from "@/hooks/use-notes";
import { cn } from "@/lib/utils";

const CATEGORY_IDS = NOTE_CATEGORIES.map((category) => category.id);
type CategoryId = (typeof CATEGORY_IDS)[number];

function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp);
}

function matchesQuery(note: TreeNote, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  return [note.title, note.content, note.tags.join(" ")].some((text) =>
    text.toLowerCase().includes(needle),
  );
}

function splitTags(raw: string) {
  return raw
    .split(/[，,、\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default function MemoryTreePage() {
  const { notes, createNote, updateNote } = useNotes();
  const [activeCategory, setActiveCategory] =
    useState<CategoryId>("all");
  const [query, setQuery] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [category, setCategory] = useState<NoteCategory>("course");
  const searchRef = useRef<HTMLInputElement>(null);
  const editorPanelRef = useRef<HTMLDivElement>(null);
  const firefliesRef = useRef<ParticleFieldHandle>(null);

  const counts = useMemo(() => {
    const result: Record<CategoryId, number> = {
      all: notes.length,
      course: 0,
      project: 0,
      internship: 0,
      inspiration: 0,
    };

    for (const note of notes) {
      result[note.category] += 1;
    }

    return result;
  }, [notes]);

  const organizedCount = useMemo(
    () => notes.filter((note) => note.tags.length > 0).length,
    [notes],
  );

  const visibleNotes = useMemo(() => {
    return notes
      .filter((note) =>
        activeCategory === "all" ? true : note.category === activeCategory,
      )
      .filter((note) => matchesQuery(note, query))
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 3);
  }, [activeCategory, notes, query]);

  const closeEditor = useCallback(() => {
    setEditorOpen(false);
    setEditingId(null);
  }, []);

  const openNewEditor = useCallback(() => {
    setEditingId(null);
    setTitle("");
    setContent("");
    setTags("");
    setCategory(activeCategory === "all" ? "course" : activeCategory);
    setEditorOpen(true);
  }, [activeCategory]);

  const openEditor = useCallback((note: TreeNote) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setTags(note.tags.join("、"));
    setCategory(note.category);
    setEditorOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === "Escape") {
        closeEditor();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeEditor]);

  const handleSave = () => {
    const input = {
      title,
      content,
      tags: splitTags(tags),
      category,
    };

    let savedId: string | null = editingId;
    if (editingId) {
      updateNote(editingId, input);
    } else {
      savedId = createNote(input).id;
    }

    const card =
      savedId === null
        ? null
        : document.querySelector<HTMLElement>(
            `[data-note-id="${savedId}"]`,
          );
    const source = card ?? editorPanelRef.current;
    const rect = source?.getBoundingClientRect();
    if (rect) {
      firefliesRef.current?.burst({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    }

    closeEditor();
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-[#f1e4c3]">
      <div
        className="fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          backgroundImage: "url('/images/forest-notes-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center 42%",
          backgroundRepeat: "no-repeat",
        }}
      />

      <ParticleField
        ref={firefliesRef}
        colors={["#9FE1CB", "#7FD8C0"]}
        burstColors={["#E8C987", "#F1E4C3"]}
        desktopCount={36}
        mobileCount={22}
        minSpeed={6}
        maxSpeed={12}
      />

      <div className="relative z-[3] flex min-h-screen flex-col px-4 pb-28 pt-5 sm:px-6 lg:px-8">
        <header className="mx-auto w-full max-w-[1480px]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div
                data-glass
                className="glass-panel glass-panel--bright inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.24em] text-[#f1e4c3]"
                style={{ borderRadius: 9999 }}
              >
                <Leaf className="size-3.5 text-[#9fe1cb]" strokeWidth={1.8} />
                言川
              </div>

              <h1 className="mt-3 font-display text-xl font-semibold tracking-[0.14em] text-[#eaf4ec] drop-shadow-[0_2px_10px_rgba(5,20,14,0.68)] sm:text-2xl">
                记忆树海 · 笔记记录
              </h1>
              <p className="mt-1.5 max-w-md text-xs leading-5 text-[#cbe4d6]/85 drop-shadow-[0_1px_6px_rgba(5,20,14,0.62)]">
                每片叶子都是一段被林间保存的记忆。
              </p>
            </div>

            <Link
              href="/"
              data-glass
              className="glass-panel inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-xs font-semibold text-[#f1e4c3]"
              style={{ borderRadius: 9999 }}
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.8} />
              返回浮空岛
            </Link>
          </div>
        </header>

        <div className="mx-auto mt-6 w-full max-w-[1480px] flex-1">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[190px_minmax(0,1fr)_240px]">
            <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {NOTE_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-glass
                  aria-pressed={activeCategory === item.id}
                  onClick={() => setActiveCategory(item.id)}
                  className={cn(
                    "glass-panel flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs",
                    activeCategory === item.id && "glass-panel--selected",
                  )}
                  style={{ borderRadius: 9999 }}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-[#9fe1cb]">
                    {counts[item.id]}
                  </span>
                </button>
              ))}
            </div>

            <aside className="hidden lg:block" aria-label="叶子分类">
              <div className="space-y-2.5">
                {NOTE_CATEGORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    data-glass
                    aria-pressed={activeCategory === item.id}
                    onClick={() => setActiveCategory(item.id)}
                    className={cn(
                      "glass-panel block w-full px-4 py-3 text-left text-sm",
                      activeCategory === item.id && "glass-panel--selected",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate",
                          activeCategory === item.id
                            ? "text-[#f1e4c3]"
                            : "text-[#d9e8de]/85",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="text-[10px] text-[#9fe1cb]">
                        {counts[item.id]}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            <section className="min-w-0">
              <div className="mb-3 flex items-end justify-between">
                <h2 className="font-display text-base font-semibold tracking-[0.18em] text-[#eaf4ec]/90">
                  最近藏叶
                </h2>
                <span className="text-[10px] tracking-[0.16em] text-[#9fe1cb]/85">
                  林间回声 {visibleNotes.length}
                </span>
              </div>

              {visibleNotes.length === 0 ? (
                <div
                  data-glass
                  className="glass-panel px-5 py-12 text-center text-sm text-[#d9e8de]/75"
                >
                  这片枝头还没有符合条件的叶子。
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleNotes.map((note, index) => (
                    <button
                      key={note.id}
                      type="button"
                      data-glass
                      data-note-id={note.id}
                      onClick={() => openEditor(note)}
                      className={cn(
                        "glass-leaf block w-full px-5 py-4 text-left",
                        query.trim() && "ring-1 ring-[#9fe1cb]/60",
                      )}
                      style={{
                        transform:
                          index === 1
                            ? "translateX(18px)"
                            : index === 2
                              ? "translateX(8px)"
                              : undefined,
                      }}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] tracking-[0.14em] text-[#9fe1cb]/85">
                          {formatTime(note.updatedAt)}
                        </span>
                        {note.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full border border-[#e3b65c]/25 bg-[#9fe1cb]/8 px-2 py-0.5 text-[10px] text-[#cbe4d6]"
                          >
                            <Tag className="size-2.5" strokeWidth={1.8} />
                            {tag}
                          </span>
                        ))}
                      </div>

                      <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[#f1e4c3]">
                        {note.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#d9e8de]/72">
                        {note.content}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <aside className="space-y-4">
              {editorOpen ? (
                <div
                  ref={editorPanelRef}
                  data-glass
                  className="glass-panel p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] tracking-[0.22em] text-[#9fe1cb]">
                        {editingId ? "续写旧叶" : "刻下新叶"}
                      </p>
                      <h2 className="mt-1 font-display text-lg font-semibold text-[#f1e4c3]">
                        叶上落笔
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={closeEditor}
                      className="rounded-full px-2 py-1 text-[10px] text-[#d9e8de]/60 transition hover:text-[#f1e4c3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fe1cb]/70"
                    >
                      收起
                    </button>
                  </div>

                  <label className="mt-5 block">
                    <span className="text-[10px] tracking-[0.18em] text-[#9fe1cb]/90">
                      叶上题名
                    </span>
                    <input
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="给这片叶子一个名字"
                      className="mt-1.5 w-full rounded-xl border border-[#9fe1cb]/25 bg-[#0b1f18]/55 px-3 py-2 text-sm text-[#f1e4c3] outline-none placeholder:text-[#d9e8de]/45 focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                    />
                  </label>

                  <label className="mt-4 block">
                    <span className="text-[10px] tracking-[0.18em] text-[#9fe1cb]/90">
                      写下这段记忆
                    </span>
                    <textarea
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      rows={6}
                      placeholder="写下这段记忆……"
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#9fe1cb]/25 bg-[#0b1f18]/55 px-3 py-2 text-sm leading-6 text-[#f1e4c3] outline-none placeholder:text-[#d9e8de]/45 focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                    />
                  </label>

                  <label className="mt-4 block">
                    <span className="text-[10px] tracking-[0.18em] text-[#9fe1cb]/90">
                      系上苔痕标签
                    </span>
                    <input
                      value={tags}
                      onChange={(event) => setTags(event.target.value)}
                      placeholder="检索、复盘、灵感……"
                      className="mt-1.5 w-full rounded-xl border border-[#9fe1cb]/25 bg-[#0b1f18]/55 px-3 py-2 text-sm text-[#f1e4c3] outline-none placeholder:text-[#d9e8de]/45 focus:border-[#9fe1cb]/60 focus:ring-2 focus:ring-[#9fe1cb]/40"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleSave}
                    className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#e3b65c]/40 bg-[#e3b65c]/12 text-sm font-semibold text-[#f1e4c3] transition hover:border-[#e3b65c]/70 hover:bg-[#e3b65c]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fe1cb]/70"
                  >
                    <Feather className="size-4" strokeWidth={1.8} />
                    封存此叶
                  </button>
                </div>
              ) : (
                <>
                  <div
                    data-glass
                    className="glass-panel px-5 py-4"
                  >
                    <p className="text-[10px] tracking-[0.22em] text-[#9fe1cb]">
                      林间藏量
                    </p>
                    <div className="mt-3 flex items-end justify-between">
                      <div>
                        <p className="font-display text-3xl font-bold text-[#f1e4c3]">
                          {notes.length}
                        </p>
                        <p className="text-[10px] text-[#d9e8de]/70">片藏叶</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-2xl font-bold text-[#9fe1cb]">
                          {organizedCount}
                        </p>
                        <p className="text-[10px] text-[#d9e8de]/70">已整理</p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-glass
                    onClick={openNewEditor}
                    className="glass-panel flex w-full items-center gap-3 px-5 py-4 text-left"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#9fe1cb]/40 bg-[#9fe1cb]/10 text-[#9fe1cb]">
                      <Feather className="size-4" strokeWidth={1.8} />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-[#f1e4c3]">
                        刻下新叶
                      </span>
                      <span className="block text-[10px] text-[#d9e8de]/70">
                        落笔，让记忆长成叶子
                      </span>
                    </span>
                  </button>
                </>
              )}
            </aside>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-5 z-[3] px-4 sm:px-6">
        <div
          data-glass
          className="glass-panel mx-auto flex h-12 max-w-xl items-center gap-3 rounded-full px-4"
          style={{ borderRadius: 9999 }}
        >
          <Search className="size-4 shrink-0 text-[#9fe1cb]" strokeWidth={1.8} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="追寻某片叶子……"
            aria-label="搜索笔记"
            className="min-w-0 flex-1 bg-transparent text-sm text-[#f1e4c3] outline-none placeholder:text-[#d9e8de]/55"
          />
          <kbd className="shrink-0 rounded-md border border-[#e3b65c]/35 bg-[#9fe1cb]/10 px-1.5 py-0.5 text-[10px] text-[#e3b65c]">
            ⌘ K
          </kbd>
        </div>
      </div>
    </div>
  );
}
