import "server-only";
import type {
  NoteAnalysis,
  PlanDraft,
  QuizPayload,
  QuizQuestion,
  StudyLog,
} from "../types";
import { safeJsonParse } from "../utils";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type AiConfig = {
  configured: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
};

export class AiConfigurationError extends Error {
  constructor() {
    super("尚未配置 AI。请到“设置与数据”按 5 个步骤填写 .env.local。");
    this.name = "AiConfigurationError";
  }
}

export function getAiConfig(): AiConfig {
  const baseUrl = (process.env.AI_BASE_URL ?? "https://api.openai.com/v1")
    .trim()
    .replace(/\/+$/, "");
  const apiKey = (process.env.AI_API_KEY ?? "").trim();
  const model = (process.env.AI_MODEL ?? "gpt-4.1-mini").trim();
  return {
    configured: Boolean(apiKey && model),
    baseUrl,
    apiKey,
    model,
  };
}

async function chatCompletion(
  messages: ChatMessage[],
  options?: {
    temperature?: number;
    responseFormat?: "json_object";
  },
) {
  const config = getAiConfig();
  if (!config.configured) throw new AiConfigurationError();

  const endpoint = config.baseUrl.endsWith("/chat/completions")
    ? config.baseUrl
    : `${config.baseUrl}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: options?.temperature ?? 0.55,
      ...(options?.responseFormat
        ? { response_format: { type: options.responseFormat } }
        : {}),
    }),
    signal: AbortSignal.timeout(90_000),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `AI 服务返回 ${response.status}。${detail.slice(0, 240) || "请检查接口地址、模型名称和 Key。"}`,
    );
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("AI 没有返回内容，请稍后重试。");
  return content;
}

function normalizeQuestions(value: unknown): QuizQuestion[] {
  if (!value || typeof value !== "object") return [];
  const candidate = value as {
    questions?: Array<{
      question?: string;
      options?: unknown[];
      correctIndex?: number;
      explanation?: string;
    }>;
  };
  if (!Array.isArray(candidate.questions)) return [];

  return candidate.questions
    .filter(
      (question) =>
        typeof question.question === "string" &&
        Array.isArray(question.options) &&
        question.options.length >= 2,
    )
    .slice(0, 6)
    .map((question) => ({
      question: question.question as string,
      options: question.options!.map(String).slice(0, 6),
      correctIndex:
        typeof question.correctIndex === "number" &&
        question.correctIndex >= 0 &&
        question.correctIndex < question.options!.length
          ? question.correctIndex
          : 0,
      explanation:
        typeof question.explanation === "string"
          ? question.explanation
          : "请结合今天的学习记录再次检查这个知识点。",
    }));
}

export async function generateQuiz(
  context: string,
  difficulty: string,
): Promise<QuizPayload> {
  const content = await chatCompletion(
    [
      {
        role: "system",
        content:
          "你是一位严格但友善的学习教练。只基于提供的学习记录出题，不编造记录中没有依据的具体事实。输出必须是一个 JSON 对象，不要使用 Markdown 代码块。",
      },
      {
        role: "user",
        content: `难度：${difficulty}。

请根据以下学习上下文生成 3 到 5 道检测理解程度的单选题。
JSON 格式必须严格如下：
{
  "title": "短标题",
  "introduction": "一段简短说明",
  "questions": [
    {
      "question": "题目",
      "options": ["选项A", "选项B", "选项C", "选项D"],
      "correctIndex": 0,
      "explanation": "答案解析"
    }
  ]
}

学习上下文：
${context}`,
      },
    ],
    { temperature: 0.35, responseFormat: "json_object" },
  );

  const parsed = safeJsonParse<{
    title?: string;
    introduction?: string;
    questions?: unknown;
  }>(content);
  const questions = normalizeQuestions(parsed);
  if (!parsed || questions.length === 0) {
    throw new Error("AI 返回的题目格式不完整，请重新生成一次。");
  }
  return {
    title: parsed.title ?? "理解检测",
    introduction:
      parsed.introduction ?? "先独立作答，再看解析检查自己的理解。",
    questions,
  };
}

export async function generateFirstFollowup(context: string) {
  return chatCompletion([
    {
      role: "system",
      content:
        "你是一位苏格拉底式学习教练。每次只问一个最关键的问题，用中文，不一次性罗列问题。不要复述整段记录。",
    },
    {
      role: "user",
      content: `请阅读下面的学习记录，从“是否真正理解”的角度提出第一个追问。只输出问题本身。\n\n${context}`,
    },
  ]);
}

export async function analyzeNote(context: string): Promise<NoteAnalysis> {
  const content = await chatCompletion(
    [
      {
        role: "system",
        content:
          "你是一位严谨的学习内容分析师。只根据用户笔记中明确出现的内容工作，不补充未经记录支持的结论。返回 JSON，不要使用 Markdown 代码块。",
      },
      {
        role: "user",
        content: `请阅读下面这篇学习笔记，完成四件事：
1. 提取知识框架，用简短 Markdown 标题和层级关系组织概念；
2. 列出 3 到 8 个可独立检验的知识点；
3. 指出为了确认真正理解，应该重点提问什么；
4. 不生成题目，只确定提问方向。

严格返回：
{
  "framework": "Markdown 知识框架",
  "knowledgePoints": ["知识点 1", "知识点 2"],
  "questionFocus": ["应重点追问的方向 1", "方向 2"]
}

学习上下文：
${context}`,
      },
    ],
    { temperature: 0.25, responseFormat: "json_object" },
  );

  const parsed = safeJsonParse<{
    framework?: unknown;
    knowledgePoints?: unknown;
    questionFocus?: unknown;
  }>(content);
  if (
    !parsed ||
    typeof parsed.framework !== "string" ||
    !Array.isArray(parsed.knowledgePoints) ||
    !Array.isArray(parsed.questionFocus)
  ) {
    throw new Error("AI 返回的知识分析格式不完整，请稍后重试。");
  }

  const knowledgePoints = parsed.knowledgePoints
    .map(String)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 10);
  const questionFocus = parsed.questionFocus
    .map(String)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
  if (!knowledgePoints.length || !questionFocus.length) {
    throw new Error("AI 没有提取到足够的知识点，请补充笔记后重试。");
  }

  return {
    framework: parsed.framework.trim(),
    knowledgePoints,
    questionFocus,
    analyzedAt: Date.now(),
  };
}

export async function generateFramework(context: string) {
  return chatCompletion([
    {
      role: "system",
      content:
        "你是一位知识结构设计师。只基于笔记及其知识分析，使用中文 Markdown 提取清晰的知识框架。不要编造笔记中没有依据的事实，不要写学习计划或鼓励语。",
    },
    {
      role: "user",
      content: `请把下面内容整理为可复习的知识框架。包含：核心概念、概念之间的关系、关键推理或步骤、仍待验证的边界。控制在 700 字以内。\n\n${context}`,
    },
  ]);
}

export async function continueFollowup(context: string, conversation: string) {
  return chatCompletion([
    {
      role: "system",
      content:
        "你是一位苏格拉底式学习教练。判断学习者回答中的概念、依据和遗漏，然后只提出下一个问题。回答准确时继续加深，不准确时先指出具体问题并追问。每次只输出一个核心问题，可以有一两句简短反馈。",
    },
    {
      role: "user",
      content: `原始学习上下文：\n${context}\n\n已有对话：\n${conversation}\n\n请继续追问。`,
    },
  ]);
}

export async function generateReview(context: string) {
  return chatCompletion([
    {
      role: "system",
      content:
        "你是一位善于发现盲点的学习教练。只基于学习记录分析。输出精炼 Markdown，依次包含：今日收获、可能遗漏、理解检查、下一步。不要虚构用户没有写过的经历。",
    },
    {
      role: "user",
      content: `请为下面这次学习做今日复盘。不要超过 500 字。\n\n${context}`,
    },
  ]);
}

export type PlanRequest = {
  topic: string;
  background: string;
  weeklyHours: string;
  deadline: string;
  depth: string;
};

export async function generatePlanDraft(
  request: PlanRequest,
): Promise<{ plan: PlanDraft; source: "ai" | "local" }> {
  const config = getAiConfig();
  if (!config.configured) {
    return {
      plan: buildLocalPlan(request),
      source: "local",
    };
  }

  const content = await chatCompletion(
    [
      {
        role: "system",
        content:
          "你是学习路径设计师。依据学习者的基础、投入时间、期限和深度生成可执行、不过度堆砌内容的学习计划。只能返回 JSON，不要使用 Markdown。",
      },
      {
        role: "user",
        content: `请生成 3 到 6 个阶段的学习计划，返回格式：
{
  "title": "计划标题",
  "description": "总体目标与节奏说明",
  "stages": [
    {
      "title": "阶段名称",
      "learningGoal": "阶段目标",
      "completionCriteria": "可验证的完成标准"
    }
  ]
}

学习者需求：
- 想学：${request.topic}
- 当前基础：${request.background}
- 每周投入：${request.weeklyHours}
- 期望期限：${request.deadline}
- 深度：${request.depth}`,
      },
    ],
    { temperature: 0.45, responseFormat: "json_object" },
  );

  const plan = safeJsonParse<PlanDraft>(content);
  if (
    !plan ||
    typeof plan.title !== "string" ||
    !Array.isArray(plan.stages) ||
    plan.stages.length === 0
  ) {
    throw new Error("AI 返回的学习计划格式不完整，请重新生成。");
  }
  return {
    plan: {
      title: plan.title,
      description: plan.description ?? "",
      stages: plan.stages.slice(0, 8).map((stage) => ({
        title: String(stage.title ?? "未命名阶段"),
        learningGoal: String(stage.learningGoal ?? ""),
        completionCriteria: String(stage.completionCriteria ?? ""),
      })),
    },
    source: "ai",
  };
}

function buildLocalPlan(request: PlanRequest): PlanDraft {
  const title = `${request.topic}学习路径`;
  return {
    title,
    description: `按每周约 ${request.weeklyHours} 的投入，围绕“${request.background}”的基础逐步推进。这是本地生成的目录骨架，可先修改，再确认加入学习空间。`,
    stages: [
      {
        title: "建立全景",
        learningGoal: `理解 ${request.topic} 的核心概念、应用场景与知识边界。`,
        completionCriteria: "能用自己的话画出知识地图，并解释至少 5 个核心概念。",
      },
      {
        title: "最小实践",
        learningGoal: `完成一个规模足够小的 ${request.topic} 实践。`,
        completionCriteria: "有一个可以运行或展示的最小成果，并记录主要问题。",
      },
      {
        title: "深入关键机制",
        learningGoal: "聚焦实践中暴露出的薄弱环节，理解关键原理。",
        completionCriteria: "能解释关键机制的输入、输出和失败原因。",
      },
      {
        title: "综合项目",
        learningGoal: `把 ${request.topic} 的知识组合成一个完整项目。`,
        completionCriteria: "项目达到计划深度，并完成复盘与下一步行动清单。",
      },
    ],
  };
}

export function buildStudyContext(input: {
  taskTitle: string;
  taskDescription: string;
  stageTitle: string | null;
  stageGoal: string;
  stageCriteria: string;
  log: Pick<
    StudyLog,
    "title" | "content" | "questions" | "analysisJson"
  >;
  recentLogs?: Array<Pick<StudyLog, "title" | "content">>;
}) {
  const recent =
    input.recentLogs
      ?.slice(0, 3)
      .map((log) => `- ${log.title}：${log.content}`)
      .join("\n") || "无";

  return `长期任务：${input.taskTitle}
任务目标：${input.taskDescription || "未填写"}
所在目录：${input.stageTitle ?? "任务根目录"}
目录说明：${input.stageGoal || input.stageCriteria || "未填写"}
笔记标题：${input.log.title || "未命名笔记"}
笔记正文：
${input.log.content}
笔记中的疑问：
${input.log.questions || "无"}
已确认的知识分析：
${input.log.analysisJson || "暂无"}
最近笔记：
${recent}`;
}
