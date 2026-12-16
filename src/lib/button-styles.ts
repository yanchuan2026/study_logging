import { cn } from "@/lib/utils";

export const buttonStyles = ({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger" | "lime";
  size?: "sm" | "md" | "lg" | "icon";
  className?: string;
} = {}) =>
  cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium outline-none ring-offset-2 ring-offset-canvas focus-visible:ring-2 focus-visible:ring-sky disabled:pointer-events-none disabled:opacity-50",
    {
      "bg-sky text-white shadow-sm hover:bg-abyss": variant === "primary",
      "bg-paper text-ink ring-1 ring-inset ring-line/70 hover:bg-canvas":
        variant === "secondary",
      "text-moss hover:bg-sky/10 hover:text-ink": variant === "ghost",
      "border border-line/70 bg-transparent text-moss hover:bg-sky hover:text-white":
        variant === "outline",
      "bg-coral/15 text-ink hover:bg-coral/25": variant === "danger",
      "bg-gold text-ink hover:bg-gold/85": variant === "lime",
      "h-8 px-3.5 text-xs": size === "sm",
      "h-10 px-5 text-sm": size === "md",
      "h-12 px-6 text-sm": size === "lg",
      "size-10 p-0": size === "icon",
    },
    className,
  );
