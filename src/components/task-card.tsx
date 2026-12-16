import Link from "next/link";
import { ArrowUpRight, BookMarked, CalendarDays, Files } from "lucide-react";
import { Card } from "@/components/ui/card";
import { TaskStatusBadge } from "@/components/status-badge";
import type { TaskWithStages } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function TaskCard({ task }: { task: TaskWithStages }) {
  return (
    <Link href={`/tasks/${task.id}`} className="group block">
      <Card className="h-full p-5 transition duration-300 hover:-translate-y-1 hover:border-moss/20 hover:shadow-lift sm:p-6">
        <div className="mb-6 flex items-start justify-between gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sky/10 text-sky">
            <BookMarked className="size-5" strokeWidth={1.8} />
          </span>
          <TaskStatusBadge
            status={task.status}
            archived={Boolean(task.archivedAt)}
          />
        </div>
        <h3 className="font-display text-xl font-bold leading-snug text-ink group-hover:text-sky">
          {task.title}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-moss/60">
          {task.description || "还没有填写任务目标。"}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-line/30 pt-4 text-xs text-moss/60">
          <span className="flex items-center gap-1.5">
            <Files className="size-3.5" />
            {task.logCount} 篇笔记
          </span>
          <span className="flex items-center gap-2">
            <CalendarDays className="size-3.5" />
            {formatDate(task.startDate, "yyyy.M.d")} 开始
            <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" />
          </span>
        </div>
      </Card>
    </Link>
  );
}
