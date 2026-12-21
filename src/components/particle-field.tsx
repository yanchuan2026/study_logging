"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

export interface ParticleFieldHandle {
  burst: (origin: { x: number; y: number }) => void;
}

interface AmbientParticle {
  x: number;
  y: number;
  baseX: number;
  size: number;
  vy: number;
  amp: number;
  freq: number;
  phase: number;
  baseAlpha: number;
  lowAlpha: number;
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface ParticleFieldProps {
  colors?: string[];
  burstColors?: string[];
  desktopCount?: number;
  mobileCount?: number;
  minSpeed?: number;
  maxSpeed?: number;
  swayMin?: number;
  swayMax?: number;
  hoverSelector?: string;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export const ParticleField = forwardRef<
  ParticleFieldHandle,
  ParticleFieldProps
>(function ParticleField(
  {
    colors = ["#EAF2F7", "#B5D4F4"],
    burstColors = ["#E3B65C"],
    desktopCount = 40,
    mobileCount = 22,
    minSpeed = 5,
    maxSpeed = 10,
    swayMin = 4,
    swayMax = 8,
    hoverSelector = ".glass-leaf",
  },
  ref,
) {
  const ambientRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<HTMLCanvasElement>(null);
  const ambientRaf = useRef(0);
  const burstRaf = useRef(0);
  const particles = useRef<AmbientParticle[]>([]);
  const bursts = useRef<BurstParticle[]>([]);
  const inputFocus = useRef(false);
  const reduced = useRef(prefersReducedMotion());
  const hoveredLeaf = useRef<{
    cx: number;
    cy: number;
    radius: number;
  } | null>(null);
  const ambientLast = useRef(0);
  const burstLast = useRef(0);

  function makeParticles(width: number, height: number) {
    const count = window.innerWidth < 768 ? mobileCount : desktopCount;
    const list: AmbientParticle[] = [];

    for (let i = 0; i < count; i += 1) {
      list.push({
        x: Math.random() * width,
        y: Math.random() * height,
        baseX: Math.random() * width,
        size: Math.random() < 0.12 ? 3 : 1 + Math.random(),
        vy: minSpeed + Math.random() * (maxSpeed - minSpeed),
        amp: swayMin + Math.random() * (swayMax - swayMin),
        freq: 0.2 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.22 + Math.random() * 0.3,
        lowAlpha: 0.05 + Math.random() * 0.05,
        color: colors[i % colors.length],
      });
    }

    return list;
  }

  function panelRects() {
    return Array.from(
      document.querySelectorAll<HTMLElement>("[data-glass]"),
    )
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width > 0 && rect.height > 0)
      .map((rect) => ({
        left: rect.left - 24,
        top: rect.top - 24,
        right: rect.right + 24,
        bottom: rect.bottom + 24,
      }));
  }

  function burstFrame(time: number) {
    const canvas = burstRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      burstRaf.current = 0;
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    const dt = Math.min((time - burstLast.current) / 1000 || 0.016, 0.05);
    burstLast.current = time;

    ctx.clearRect(0, 0, width, height);
    bursts.current = bursts.current.filter(
      (particle) => particle.life < particle.maxLife,
    );

    for (const particle of bursts.current) {
      particle.life += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 18 * dt;

      const alpha = 1 - particle.life / particle.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.shadowBlur = 0;

    if (bursts.current.length > 0) {
      burstRaf.current = requestAnimationFrame(burstFrame);
    } else {
      burstRaf.current = 0;
      ctx.clearRect(0, 0, width, height);
    }
  }

  function spawnBurst(origin: { x: number; y: number }) {
    const count = 8 + Math.floor(Math.random() * 5);
    const next: BurstParticle[] = [];

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 50;
      next.push({
        x: origin.x,
        y: origin.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        life: 0,
        maxLife: 0.6,
        size: 1 + Math.random() * 2,
        color: burstColors[i % burstColors.length],
      });
    }

    bursts.current = next;
    if (!burstRaf.current) {
      burstLast.current = performance.now();
      burstRaf.current = requestAnimationFrame(burstFrame);
    }
  }

  useImperativeHandle(
    ref,
    () => ({
      burst(origin) {
        if (!reduced.current) {
          spawnBurst(origin);
        }
      },
    }),
    [],
  );

  useEffect(() => {
    const canvas = ambientRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles.current = makeParticles(window.innerWidth, window.innerHeight);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (time: number) => {
      ambientRaf.current = requestAnimationFrame(draw);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      const dt = Math.min((time - ambientLast.current) / 1000 || 0.016, 0.05);
      ambientLast.current = time;
      ctx.clearRect(0, 0, width, height);

      if (reduced.current) {
        for (const particle of particles.current) {
          ctx.globalAlpha = particle.baseAlpha * 0.7;
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      const rects = panelRects();
      const focusFactor = inputFocus.current ? 0.35 : 1;
      const hover = hoveredLeaf.current;

      for (const particle of particles.current) {
        particle.y -= particle.vy * dt;
        particle.phase += particle.freq * dt;

        if (hover) {
          const dx = hover.cx - particle.baseX;
          const dy = hover.cy - particle.y;
          const distance = Math.hypot(dx, dy);
          if (distance < hover.radius && distance > 1) {
            const pull = (1 - distance / hover.radius) * 28 * dt;
            particle.baseX += (dx / distance) * pull;
            particle.y += (dy / distance) * pull;
          }
        }

        particle.x = particle.baseX + Math.sin(particle.phase) * particle.amp;

        if (particle.y < -10) {
          particle.y = height + 10;
          particle.baseX = Math.random() * width;
          particle.x = particle.baseX;
        }

        let alpha = particle.baseAlpha;
        for (const rect of rects) {
          if (
            particle.x >= rect.left &&
            particle.x <= rect.right &&
            particle.y >= rect.top &&
            particle.y <= rect.bottom
          ) {
            alpha = particle.lowAlpha;
            break;
          }
        }

        ctx.globalAlpha = alpha * focusFactor;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    ambientLast.current = performance.now();
    ambientRaf.current = requestAnimationFrame(draw);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(ambientRaf.current);
      } else if (!reduced.current) {
        ambientLast.current = performance.now();
        ambientRaf.current = requestAnimationFrame(draw);
      }
    };

    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      inputFocus.current = Boolean(
        target &&
          (target.tagName === "INPUT" || target.tagName === "TEXTAREA"),
      );
    };

    const onReducedChange = (event: MediaQueryListEvent) => {
      reduced.current = event.matches;
    };

    const onMouseOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const leaf = target?.closest?.(hoverSelector) as HTMLElement | null;
      if (leaf) {
        const rect = leaf.getBoundingClientRect();
        hoveredLeaf.current = {
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
          radius: Math.max(rect.width, rect.height) / 2 + 90,
        };
      }
    };

    const onMouseOut = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const related = event.relatedTarget as HTMLElement | null;
      if (
        target?.closest?.(hoverSelector) &&
        !related?.closest?.(hoverSelector)
      ) {
        hoveredLeaf.current = null;
      }
    };

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onFocus);
    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseout", onMouseOut);
    mediaQuery.addEventListener("change", onReducedChange);

    return () => {
      cancelAnimationFrame(ambientRaf.current);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onFocus);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      mediaQuery.removeEventListener("change", onReducedChange);
    };
  }, [
    colors,
    desktopCount,
    hoverSelector,
    maxSpeed,
    minSpeed,
    mobileCount,
    swayMax,
    swayMin,
  ]);

  useEffect(() => {
    const canvas = burstRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(burstRaf.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={ambientRef}
        className="pointer-events-none fixed inset-0 z-[1]"
        aria-hidden="true"
      />
      <canvas
        ref={burstRef}
        className="pointer-events-none fixed inset-0 z-[4]"
        aria-hidden="true"
      />
    </>
  );
});
