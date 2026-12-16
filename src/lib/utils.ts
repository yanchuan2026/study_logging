import { clsx, type ClassValue } from "clsx";
import { format, parseISO, subDays } from "date-fns";
import { zhCN } from "date-fns/locale";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createId() {
  return crypto.randomUUID();
}

export function todayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatDate(date: string, pattern = "M月d日") {
  try {
    return format(parseISO(date), pattern, { locale: zhCN });
  } catch {
    return date;
  }
}

export function formatDateTime(timestamp: number | null | undefined) {
  if (!timestamp) return "";
  return format(new Date(timestamp), "M月d日 HH:mm", { locale: zhCN });
}

export function getWeekday(date: string) {
  return format(parseISO(date), "EEE", { locale: zhCN });
}

export function lastNDates(count: number, endDate = new Date()) {
  return Array.from({ length: count }, (_, index) => {
    const offset = count - index - 1;
    return format(subDays(endDate, offset), "yyyy-MM-dd");
  });
}

export function calculateStreak(
  dates: string[],
  today = todayISO(),
): number {
  const uniqueDates = [...new Set(dates)].sort().reverse();
  if (uniqueDates.length === 0) return 0;

  const todayDate = parseISO(today);
  const latestDate = parseISO(uniqueDates[0]);
  const dayDifference = Math.round(
    (todayDate.getTime() - latestDate.getTime()) / 86_400_000,
  );

  if (dayDifference > 1) return 0;

  let streak = 1;
  for (let index = 1; index < uniqueDates.length; index += 1) {
    const previous = parseISO(uniqueDates[index - 1]);
    const current = parseISO(uniqueDates[index]);
    const difference = Math.round(
      (previous.getTime() - current.getTime()) / 86_400_000,
    );
    if (difference !== 1) break;
    streak += 1;
  }
  return streak;
}

export function calculateTaskProgress(
  stages: Array<{ status: string }>,
): number {
  if (stages.length === 0) return 0;
  const completed = stages.filter((stage) => stage.status === "completed").length;
  return Math.round((completed / stages.length) * 100);
}

export function stripJsonFence(value: string) {
  return value
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

export function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(stripJsonFence(value)) as T;
  } catch {
    return null;
  }
}

export function truncate(value: string, length = 100) {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trim()}…`;
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 6) return "夜深了";
  if (hour < 11) return "早上好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
}
