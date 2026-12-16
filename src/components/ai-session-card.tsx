import {
  Bot,
  CircleHelp,
  ListChecks,
  MessagesSquare,
  Network,
  UserRound,
} from "lucide-react";
import { FollowupForm } from "@/components/forms/followup-form";
import { QuizForm } from "@/components/forms/quiz-form";
import { MarkdownContent } from "@/components/markdown-content";
import { Badge } from "@/components/ui/badge";
import type {
  AiMessage,
  AiSession,
  QuizPayload,
} from "@/lib/types";
import { formatDateTime, safeJsonParse } from "@/lib/utils";

const modeMeta = {
  quiz: {
    label: "出题检测",
    icon: ListChecks,
    tone: "green" as const,
  },
  followup: {
    label: "连续追问",
    icon: MessagesSquare,
    tone: "amber" as const,
  },
  framework: {
    label: "知识框架",
    icon: Network,
    tone: "coral" as const,
  },
  review: {
    label: "旧版复盘",
    icon: CircleHelp,
    tone: "coral" as const,
  },
};

export function AiSessionCard({
  session,
  logId,
}: {
  session: AiSession & { messages: AiMessage[] };
  logId: string;
}) {
  const meta = modeMeta[session.mode];
  const firstMessage = session.messages[0];
  const quiz =
    session.mode === "quiz" && firstMessage
      ? safeJsonParse<QuizPayload>(firstMessage.content)
      : null;
  const visibleMessages =
    session.mode === "quiz"
      ? session.status === "completed"
        ? session.messages.slice(1)
        : []
      : session.messages;
  const isWaitingForAnswer =
    session.mode === "followup" &&
    session.messages.at(-1)?.role === "assistant";
  const Icon = meta.icon;

  return (
    <article
      id={`session-${session.id}`}
      className="scroll-mt-6 overflow-hidden rounded-[1.5rem] border border-line/40 bg-paper/90 shadow-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line/30 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-abyss text-gold">
            <Icon className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">{meta.label}</p>
            <p className="mt-0.5 text-[9px] tracking-wide text-moss/40">
              {formatDateTime(session.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {session.mode === "quiz" && (
            <Badge tone="default">{session.difficulty}</Badge>
          )}
          <Badge tone={session.status === "completed" ? "green" : meta.tone}>
            {session.status === "completed" ? "已完成" : "进行中"}
          </Badge>
        </div>
      </header>

      <div className="space-y-4 p-5 sm:p-6">
        {session.mode === "quiz" && session.status === "active" && quiz && (
          <QuizForm sessionId={session.id} logId={logId} quiz={quiz} />
        )}

        {visibleMessages.map((message) => (
          <div
            key={message.id}
            className={
              message.role === "assistant"
                ? "flex gap-3"
                : "ml-auto flex max-w-[88%] flex-row-reverse gap-3"
            }
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full ${
                message.role === "assistant"
                  ? "bg-canvas/70 text-sky"
                  : "bg-sky text-white"
              }`}
            >
              {message.role === "assistant" ? (
                <Bot className="size-4" />
              ) : (
                <UserRound className="size-4" />
              )}
            </span>
            <div
              className={`min-w-0 flex-1 rounded-2xl px-4 py-3 ${
                message.role === "assistant"
                  ? "border border-line/30 bg-paper/55"
                  : "bg-sky text-white"
              }`}
            >
              {message.role === "assistant" ? (
                <MarkdownContent>{message.content}</MarkdownContent>
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-6 text-white/85">
                  {message.content}
                </p>
              )}
            </div>
          </div>
        ))}

        {isWaitingForAnswer && (
          <FollowupForm sessionId={session.id} logId={logId} />
        )}

        <details className="pt-1 text-[10px] text-moss/35">
          <summary className="cursor-pointer hover:text-moss/60">
            查看本次对话使用的上下文
          </summary>
          <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-canvas/80 p-3 font-sans leading-5">
            {session.contextSnapshot}
          </pre>
        </details>
      </div>
    </article>
  );
}
