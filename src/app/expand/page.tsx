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
  Bookmark,
  Compass,
  Search,
  Star,
  Wind,
} from "lucide-react";
import { GlassPanel } from "@/components/glass-panel";
import {
  ParticleField,
  type ParticleFieldHandle,
} from "@/components/particle-field";
import {
  RESOURCE_TYPES,
  useResources,
  type ResourceType,
  type SkyResource,
} from "@/hooks/use-resources";
import { cn } from "@/lib/utils";

type CompassId = "all" | ResourceType | "learned";

const COMPASS_ITEMS: { id: CompassId; label: string }[] = [
  { id: "all", label: "全部风向" },
  ...RESOURCE_TYPES.map((type) => ({ id: type.id, label: type.label })),
  { id: "learned", label: "已学星图" },
];

const STAR_POSITIONS = [
  { x: 17, y: 27 },
  { x: 34, y: 16 },
  { x: 66, y: 20 },
  { x: 83, y: 33 },
  { x: 74, y: 59 },
  { x: 38, y: 72 },
  { x: 15, y: 56 },
];

function typeLabel(resource: SkyResource) {
  return (
    RESOURCE_TYPES.find((type) => type.id === resource.type)?.label ??
    resource.type
  );
}

function matchesQuery(resource: SkyResource, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  return [resource.title, resource.summary, typeLabel(resource)].some((text) =>
    text.toLowerCase().includes(needle),
  );
}

export default function SkyRealmPage() {
  const { resources, updateResource } = useResources();
  const [compass, setCompass] = useState<CompassId>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const particleRef = useRef<ParticleFieldHandle>(null);
  const initializedRef = useRef(false);

  const counts = useMemo(() => {
    const result: Record<CompassId, number> = {
      all: resources.length,
      article: 0,
      video: 0,
      project: 0,
      learned: 0,
    };

    for (const resource of resources) {
      result[resource.type] += 1;
      if (resource.learned) {
        result.learned += 1;
      }
    }

    return result;
  }, [resources]);

  const compassResources = useMemo(() => {
    return resources.filter((resource) => {
      if (compass === "all") {
        return true;
      }
      if (compass === "learned") {
        return resource.learned;
      }
      return resource.type === compass;
    });
  }, [compass, resources]);

  const matches = useMemo(
    () => resources.map((resource) => matchesQuery(resource, query)),
    [query, resources],
  );

  const selected =
    compassResources.find((resource) => resource.id === selectedId) ??
    compassResources[0];

  const savedCount = useMemo(
    () => resources.filter((resource) => resource.saved).length,
    [resources],
  );

  const savedTitles = useMemo(
    () =>
      resources
        .filter((resource) => resource.saved)
        .slice(0, 3)
        .map((resource) => resource.title),
    [resources],
  );

  const focusSearch = useCallback(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!initializedRef.current && resources.length > 0) {
      initializedRef.current = true;
      const firstUnlearned = resources.find((resource) => !resource.learned);
      setSelectedId((firstUnlearned ?? resources[0]).id);
    }
  }, [resources]);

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
        setQuery("");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusSearch]);

  const starStyle = (
    resource: SkyResource,
    index: number,
    isSelected: boolean,
  ) => {
    const position = STAR_POSITIONS[index % STAR_POSITIONS.length];
    const learnedShadow = resource.learned
      ? "0 0 16px 2px rgba(227, 182, 92, 0.5)"
      : "0 0 0 1px rgba(234, 242, 247, 0.12)";
    const savedRing = resource.saved
      ? ", 0 0 0 4px rgba(227, 182, 92, 0.28)"
      : "";
    const selectedRing = isSelected
      ? ", 0 0 0 3px rgba(234, 242, 247, 0.5)"
      : "";
    const matchGlow = query.trim() && matches[index]
      ? ", 0 0 10px rgba(234, 242, 247, 0.35)"
      : "";

    return {
      left: `${position.x}%`,
      top: `${position.y}%`,
      background: resource.learned ? "#E3B65C" : "rgba(20, 42, 58, 0.62)",
      borderColor: resource.learned
        ? "#F0D488"
        : "rgba(234, 242, 247, 0.55)",
      boxShadow: `${learnedShadow}${savedRing}${selectedRing}${matchGlow}`,
      transform: `translate(-50%, -50%) scale(${isSelected ? 1.16 : 1})`,
    };
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-[#eaf2f7]">
      <div
        className="fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          backgroundImage: "url('/sky-bg-clean.png')",
          backgroundSize: "cover",
          backgroundPosition: "center 45%",
          backgroundRepeat: "no-repeat",
        }}
      />

      <ParticleField
        ref={particleRef}
        colors={["#EAF2F7", "#B5D4F4"]}
        burstColors={["#E3B65C"]}
        desktopCount={40}
        mobileCount={22}
        minSpeed={5}
        maxSpeed={10}
        hoverSelector=".glass-star"
      />

      <div className="relative z-[3] flex min-h-screen flex-col px-4 pb-28 pt-5 sm:px-6 lg:px-8">
        <header className="mx-auto w-full max-w-[1480px]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <GlassPanel
                variant="sky"
                bright
                pill
                className="inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.24em]"
              >
                <Compass className="size-3.5 text-[#e3b65c]" strokeWidth={1.8} />
                言川
              </GlassPanel>

              <h1 className="mt-3 font-display text-xl font-semibold tracking-[0.14em] text-[#eef5f9] drop-shadow-[0_2px_10px_rgba(8,22,34,0.62)] sm:text-2xl">
                天空之境 · 拓展学习
              </h1>
              <p className="mt-1.5 max-w-md text-xs leading-5 text-[#cfe2f0]/90 drop-shadow-[0_1px_6px_rgba(8,22,34,0.6)]">
                学习资源不是列表，而是悬在云海中的星辰。
              </p>
            </div>

            <GlassPanel
              as={Link}
              href="/"
              variant="sky"
              pill
              className="inline-flex h-9 shrink-0 items-center gap-2 px-4 text-xs font-semibold"
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.8} />
              返回浮空岛
            </GlassPanel>
          </div>
        </header>

        <div className="mx-auto mt-6 w-full max-w-[1480px] flex-1">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[190px_minmax(0,1fr)_260px]">
            <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {COMPASS_ITEMS.map((item) => (
                <GlassPanel
                  key={item.id}
                  as="button"
                  type="button"
                  variant="sky"
                  selected={compass === item.id}
                  pill
                  onClick={() => setCompass(item.id)}
                  className="flex shrink-0 items-center gap-2 px-3.5 py-2 text-xs"
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-[#b5d4f4]">
                    {counts[item.id]}
                  </span>
                </GlassPanel>
              ))}
            </div>

            <GlassPanel
              as="aside"
              variant="sky"
              className="hidden px-3 py-3 lg:block"
            >
              <p className="px-2 pb-2 text-[10px] tracking-[0.22em] text-[#b5d4f4]">
                风向罗盘
              </p>
              <div className="space-y-2">
                {COMPASS_ITEMS.map((item) => (
                  <GlassPanel
                    key={item.id}
                    as="button"
                    type="button"
                    variant="sky"
                    selected={compass === item.id}
                    onClick={() => setCompass(item.id)}
                    className="block w-full px-3 py-2.5 text-left text-sm"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate",
                          compass === item.id
                            ? "text-[#eef5f9]"
                            : "text-[#cfe2f0]/85",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="text-[10px] text-[#b5d4f4]">
                        {counts[item.id]}
                      </span>
                    </span>
                  </GlassPanel>
                ))}
              </div>
            </GlassPanel>

            <section className="min-w-0">
              <div className="mb-2 flex items-end justify-between">
                <h2 className="font-display text-base font-semibold tracking-[0.18em] text-[#eef5f9]/90">
                  知识星图
                </h2>
                <span className="text-[10px] tracking-[0.16em] text-[#b5d4f4]/90">
                  {compassResources.length} 颗星
                </span>
              </div>

              {compassResources.length === 0 ? (
                <GlassPanel
                  variant="sky"
                  className="px-5 py-14 text-center text-sm text-[#cfe2f0]/75"
                >
                  此处尚未有星辰，去沿风探索发现第一则见闻。
                </GlassPanel>
              ) : (
                <div className="relative mx-auto h-[min(58vh,540px)] w-full max-w-3xl">
                  <svg
                    className="absolute inset-0 h-full w-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {resources.map((resource, index) => {
                      const nextIndex = (index + 1) % resources.length;
                      const start =
                        STAR_POSITIONS[index % STAR_POSITIONS.length];
                      const end =
                        STAR_POSITIONS[nextIndex % STAR_POSITIONS.length];
                      const bothMatch =
                        matches[index] && matches[nextIndex];
                      const lit = resource.learned;

                      return (
                        <line
                          key={`${resource.id}-${nextIndex}`}
                          x1={start.x}
                          y1={start.y}
                          x2={end.x}
                          y2={end.y}
                          stroke={lit ? "#E3B65C" : "rgba(234, 242, 247, 0.38)"}
                          strokeWidth={lit ? 1.5 : 1}
                          vectorEffect="non-scaling-stroke"
                          opacity={bothMatch ? (lit ? 0.9 : 0.4) : 0.08}
                          style={{ transition: "stroke 600ms ease, opacity 600ms ease" }}
                        />
                      );
                    })}
                  </svg>

                  {resources.map((resource, index) => {
                    const isSelected = selected?.id === resource.id;
                    const dimmed = query.trim() && !matches[index];

                    return (
                      <button
                        key={resource.id}
                        type="button"
                        aria-label={resource.title}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(resource.id)}
                        className={cn(
                          "absolute z-10 h-5 w-5 rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-[#eaf2f7]/70",
                          dimmed && "pointer-events-none opacity-20",
                        )}
                        style={{
                          ...starStyle(resource, index, isSelected),
                          transition:
                            "background-color 600ms ease, border-color 600ms ease, box-shadow 300ms ease, transform 200ms ease",
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </section>

            <aside className="space-y-4">
              <GlassPanel variant="sky" bright className="px-5 py-4">
                <p className="text-[10px] tracking-[0.22em] text-[#b5d4f4]">
                  行囊
                </p>
                <div className="mt-3">
                  <p className="font-display text-3xl font-bold text-[#eef5f9]">
                    {savedCount}
                  </p>
                  <p className="text-[10px] text-[#cfe2f0]/70">已收入行囊</p>
                </div>
                {savedTitles.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-[#e3b65c]/20 pt-3">
                    {savedTitles.map((item) => (
                      <p
                        key={item}
                        className="truncate text-[11px] text-[#cfe2f0]/80"
                      >
                        {item}
                      </p>
                    ))}
                  </div>
                )}
              </GlassPanel>

              <GlassPanel variant="sky" bright className="p-5">
                {selected ? (
                  <>
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] tracking-[0.2em] text-[#b5d4f4]">
                        {typeLabel(selected)}
                      </p>
                      <span className="text-[10px] text-[#e3b65c]">
                        {selected.estimatedMinutes} 分钟
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-[#eef5f9]">
                      {selected.title}
                    </h2>
                    <p className="mt-3 text-xs leading-6 text-[#cfe2f0]/80">
                      {selected.summary}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        updateResource(selected.id, {
                          saved: !selected.saved,
                        })
                      }
                      className={cn(
                        "mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5d4f4]/70",
                        selected.saved
                          ? "border-[#e3b65c]/70 bg-[#e3b65c]/15 text-[#f1e4c3]"
                          : "border-[#e3b65c]/40 bg-[#e3b65c]/10 text-[#eef5f9] hover:border-[#e3b65c]/70",
                      )}
                    >
                      <Bookmark className="size-4" strokeWidth={1.8} />
                      {selected.saved ? "已收进行囊" : "收入行囊"}
                    </button>

                    <button
                      type="button"
                      disabled={selected.learned}
                      onClick={() =>
                        updateResource(selected.id, { learned: true })
                      }
                      className={cn(
                        "mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5d4f4]/70 disabled:cursor-default",
                        selected.learned
                          ? "border-[#e3b65c]/60 bg-[#e3b65c]/20 text-[#f1e4c3]"
                          : "border-[#9fd0f0]/35 bg-[#9fd0f0]/10 text-[#eef5f9] hover:border-[#9fd0f0]/70",
                      )}
                    >
                      <Star className="size-4" strokeWidth={1.8} />
                      {selected.learned ? "星辰已点亮" : "点亮星辰"}
                    </button>
                  </>
                ) : (
                  <p className="py-8 text-center text-sm text-[#cfe2f0]/70">
                    沿风探索，遇见一则新的见闻。
                  </p>
                )}
              </GlassPanel>
            </aside>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-5 z-[3] px-4 sm:px-6">
        <GlassPanel
          variant="sky"
          bright
          pill
          className="mx-auto flex h-12 max-w-xl items-center gap-3 px-4"
        >
          <Search className="size-4 shrink-0 text-[#b5d4f4]" strokeWidth={1.8} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="在云海中寻找一则见闻……"
            aria-label="搜索资源"
            className="min-w-0 flex-1 bg-transparent text-sm text-[#eef5f9] outline-none placeholder:text-[#cfe2f0]/50"
          />
          <kbd className="shrink-0 rounded-md border border-[#e3b65c]/35 bg-[#b5d4f4]/10 px-1.5 py-0.5 text-[10px] text-[#e3b65c]">
            ⌘ K
          </kbd>
        </GlassPanel>
      </div>
    </div>
  );
}
