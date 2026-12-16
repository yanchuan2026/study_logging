import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "green" | "amber" | "coral" | "dark";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide",
        {
          "bg-canvas/70 text-moss": tone === "default",
          "bg-success/15 text-success": tone === "green",
          "bg-gold/20 text-ink": tone === "amber",
          "bg-coral/15 text-coral": tone === "coral",
          "bg-abyss text-white": tone === "dark",
        },
        className,
      )}
      {...props}
    />
  );
}
