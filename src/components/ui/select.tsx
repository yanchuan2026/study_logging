"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-11 w-full appearance-none rounded-2xl border border-line/70 bg-paper/55 px-4 text-sm text-ink outline-none transition focus:border-sky/70 focus:bg-paper/80 focus:ring-4 focus:ring-sky/10",
      className,
    )}
    {...props}
  />
));
Select.displayName = "Select";
