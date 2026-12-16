import Link from "next/link";
import {
  ChevronRight,
  FilePlus2,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
} from "lucide-react";
import type { Stage, StudyLog } from "@/lib/types";
import { cn } from "@/lib/utils";

export function NoteTree({
  taskId,
  stages,
  notes,
  activeNoteId,
}: {
  taskId: string;
  stages: Stage[];
  notes: StudyLog[];
  activeNoteId?: string;
}) {
  const rootStages = stages.filter((stage) => !stage.parentId);
  const rootNotes = notes.filter(
    (note) => !note.parentId && !note.stageId,
  );

  return (
    <div className="space-y-1">
      {rootStages.map((stage) => (
        <DirectoryNode
          key={stage.id}
          stage={stage}
          stages={stages}
          notes={notes}
          taskId={taskId}
          activeNoteId={activeNoteId}
        />
      ))}
      {rootNotes.map((note) => (
        <NoteNode
          key={note.id}
          note={note}
          notes={notes}
          taskId={taskId}
          activeNoteId={activeNoteId}
          depth={0}
        />
      ))}
      <Link
        href={`/logs/new?taskId=${taskId}`}
        className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-moss/65 hover:bg-paper/60 hover:text-sky"
      >
        <FilePlus2 className="size-3.5" />
        根目录笔记
      </Link>
    </div>
  );
}

function DirectoryNode({
  stage,
  stages,
  notes,
  taskId,
  activeNoteId,
}: {
  stage: Stage;
  stages: Stage[];
  notes: StudyLog[];
  taskId: string;
  activeNoteId?: string;
}) {
  const childStages = stages.filter((item) => item.parentId === stage.id);
  const stageNotes = notes.filter(
    (note) => note.stageId === stage.id && !note.parentId,
  );

  return (
    <details open className="group/directory">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold text-ink marker:hidden hover:bg-paper/60">
        <ChevronRight className="size-3.5 text-moss/35 transition group-open/directory:rotate-90" />
        <Folder className="size-4 shrink-0 text-gold" />
        <span className="min-w-0 flex-1 truncate">{stage.title}</span>
        <Link
          href={`/logs/new?taskId=${taskId}&stageId=${stage.id}`}
          className="grid size-6 shrink-0 place-items-center rounded-md text-moss/45 hover:bg-sky/10 hover:text-sky"
          aria-label={`在 ${stage.title} 中新建笔记`}
        >
          <FilePlus2 className="size-3.5" />
        </Link>
      </summary>
      <div className="ml-4 border-l border-line/30 pl-2">
        {childStages.map((child) => (
          <DirectoryNode
            key={child.id}
            stage={child}
            stages={stages}
            notes={notes}
            taskId={taskId}
            activeNoteId={activeNoteId}
          />
        ))}
        {stageNotes.map((note) => (
          <NoteNode
            key={note.id}
            note={note}
            notes={notes}
            taskId={taskId}
            activeNoteId={activeNoteId}
            depth={0}
          />
        ))}
        {childStages.length === 0 && stageNotes.length === 0 && (
          <p className="px-3 py-2 text-[10px] text-moss/30">空目录</p>
        )}
      </div>
    </details>
  );
}

function NoteNode({
  note,
  notes,
  taskId,
  activeNoteId,
  depth,
}: {
  note: StudyLog;
  notes: StudyLog[];
  taskId: string;
  activeNoteId?: string;
  depth: number;
}) {
  const children = notes.filter((item) => item.parentId === note.id);
  const active = note.id === activeNoteId;

  return (
    <div>
      <div
        className={cn(
          "group/note flex items-center rounded-xl text-xs",
          active
            ? "bg-abyss text-white"
            : "text-moss/75 hover:bg-paper/60 hover:text-sky",
        )}
      >
        <Link
          href={`/logs/${note.id}`}
          className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2"
        >
          {children.length > 0 ? (
            <FolderOpen
              className={cn("size-3.5 shrink-0", active ? "text-gold" : "text-moss/50")}
            />
          ) : (
            <FileText
              className={cn("size-3.5 shrink-0", active ? "text-gold" : "text-moss/35")}
            />
          )}
          <span className="truncate">{note.title || "未命名笔记"}</span>
        </Link>
        <Link
          href={`/logs/new?taskId=${taskId}&parentId=${note.id}${
            note.stageId ? `&stageId=${note.stageId}` : ""
          }`}
          className={cn(
            "mr-1 grid size-6 shrink-0 place-items-center rounded-md opacity-0 transition group-hover/note:opacity-100",
            active ? "hover:bg-white/10" : "hover:bg-sky/10",
          )}
          aria-label={`在 ${note.title || "未命名笔记"} 下新建子笔记`}
        >
          <FilePlus2 className="size-3" />
        </Link>
      </div>
      {children.length > 0 && (
        <div className="ml-4 border-l border-line/30 pl-2">
          {children.map((child) => (
            <NoteNode
              key={child.id}
              note={child}
              notes={notes}
              taskId={taskId}
              activeNoteId={activeNoteId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DirectorySelect({
  stages,
  name,
}: {
  stages: Stage[];
  name: string;
}) {
  const byParent = new Map<string | null, Stage[]>();
  stages.forEach((stage) => {
    const list = byParent.get(stage.parentId) ?? [];
    list.push(stage);
    byParent.set(stage.parentId, list);
  });
  const options: Array<{ id: string; label: string }> = [];
  function walk(parentId: string | null, depth: number) {
    for (const stage of byParent.get(parentId) ?? []) {
      options.push({
        id: stage.id,
        label: `${"— ".repeat(depth)}${stage.title}`,
      });
      walk(stage.id, depth + 1);
    }
  }
  walk(null, 0);

  return (
    <select
      name={name}
      className="h-10 w-full rounded-xl border border-line/50 bg-paper/55 px-3 text-xs text-ink outline-none focus:border-sky/70"
    >
      <option value="">任务根目录</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
