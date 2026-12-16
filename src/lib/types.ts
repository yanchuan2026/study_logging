export type TaskStatus = "active" | "paused" | "completed";
export type StageStatus = "pending" | "in_progress" | "completed";
export type AiMode = "quiz" | "followup" | "framework" | "review";
export type PlanStatus = "preview" | "imported";
export type NoteStatus = "saved" | "confirmed";

export type LearningTask = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  startDate: string;
  targetDate: string | null;
  archivedAt: number | null;
  createdAt: number;
};

export type Stage = {
  id: string;
  taskId: string;
  parentId: string | null;
  title: string;
  learningGoal: string;
  completionCriteria: string;
  sortOrder: number;
  status: StageStatus;
  completedAt: number | null;
  createdAt: number;
};

export type StudyLog = {
  id: string;
  taskId: string;
  stageId: string | null;
  parentId: string | null;
  title: string;
  contentHtml: string;
  noteStatus: NoteStatus;
  analysisJson: string;
  confirmedAt: number | null;
  studyDate: string;
  content: string;
  questions: string;
  durationMinutes: number | null;
  createdAt: number;
};

export type NoteAnalysis = {
  framework: string;
  knowledgePoints: string[];
  questionFocus: string[];
  analyzedAt: number;
};

export type AiSession = {
  id: string;
  studyLogId: string;
  mode: AiMode;
  status: string;
  difficulty: string;
  contextSnapshot: string;
  createdAt: number;
};

export type AiMessage = {
  id: string;
  aiSessionId: string;
  role: "user" | "assistant";
  content: string;
  sortOrder: number;
  createdAt: number;
};

export type QuizQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type QuizPayload = {
  title: string;
  introduction: string;
  questions: QuizQuestion[];
};

export type PlanStageDraft = {
  title: string;
  learningGoal: string;
  completionCriteria: string;
};

export type PlanDraft = {
  title: string;
  description: string;
  stages: PlanStageDraft[];
};

export type TaskWithStages = LearningTask & {
  stages: Stage[];
  progress: number;
  logCount: number;
};

export type LogWithRelations = StudyLog & {
  taskTitle: string;
  stageTitle: string | null;
  aiSessionCount: number;
  latestReview: string | null;
};

export type ActionResult = {
  error?: string;
  success?: string;
};
