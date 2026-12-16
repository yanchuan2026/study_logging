import { Badge } from "@/components/ui/badge";
import type { StageStatus, TaskStatus } from "@/lib/types";

export function TaskStatusBadge({
  status,
  archived,
}: {
  status: TaskStatus;
  archived?: boolean;
}) {
  if (archived) return <Badge>已归档</Badge>;
  if (status === "active") return <Badge tone="green">进行中</Badge>;
  if (status === "paused") return <Badge tone="amber">已暂停</Badge>;
  return <Badge tone="dark">已完成</Badge>;
}

export function StageStatusBadge({ status }: { status: StageStatus }) {
  if (status === "completed") return <Badge tone="green">已完成</Badge>;
  if (status === "in_progress") return <Badge tone="amber">进行中</Badge>;
  return <Badge>未开始</Badge>;
}
