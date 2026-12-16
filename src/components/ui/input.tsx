"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-11 w-full rounded-2xl border border-line/70 bg-paper/55 px-4 text-sm text-ink outline-none transition placeholder:text-moss/55 focus:border-sky/70 focus:bg-paper/80 focus:ring-4 focus:ring-sky/10",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
