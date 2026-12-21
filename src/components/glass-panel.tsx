"use client";

import {
  createElement,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type GlassPanelVariant = "forest" | "sky" | "sea";

interface GlassPanelProps {
  as?: ElementType;
  variant?: GlassPanelVariant;
  bright?: boolean;
  selected?: boolean;
  pill?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  "data-glass"?: boolean;
  [key: string]: unknown;
}

export function GlassPanel({
  as = "div",
  variant = "forest",
  bright = false,
  selected = false,
  pill = false,
  className,
  style,
  children,
  ...rest
}: GlassPanelProps) {
  const Tag = as as ElementType;

  return createElement(
    Tag,
    {
      "data-glass": true,
      className: cn(
        "glass-panel",
        variant === "sky" && "glass-panel--sky",
        variant === "sea" && "glass-panel--sea",
        bright &&
          (variant === "sky"
            ? "glass-panel--sky-bright"
            : variant === "sea"
              ? "glass-panel--sea-bright"
              : "glass-panel--bright"),
        selected && "glass-panel--selected",
        className,
      ),
      style: pill ? { borderRadius: 9999, ...style } : style,
      ...rest,
    } as never,
    children,
  );
}
