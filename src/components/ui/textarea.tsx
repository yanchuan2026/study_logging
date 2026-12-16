"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-28 w-full rounded-2xl border border-line/70 bg-paper/55 px-4 py-3 text-sm leading-7 text-ink outline-none transition placeholder:text-moss/55 focus:border-sky/70 focus:bg-paper/80 focus:ring-4 focus:ring-sky/10",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
