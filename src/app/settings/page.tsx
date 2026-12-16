import Link from "next/link";
import {
  Bot,
  CheckCircle2,
  CircleAlert,
  Database,
  Download,
  FileText,
  FolderLock,
  KeyRound,
  ListChecks,
  ServerCog,
  Sparkles,
} from "lucide-react";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/lib/button-styles";
import { Card } from "@/components/ui/card";
import { getAiConfig } from "@/lib/ai/provider";
import { listLogs, listPlans, listTasks } from "@/lib/db/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "设置与数据" };

export default function SettingsPage() {
  const config = getAiConfig();
  const tasks = listTasks({ includeArchived: true });
  const logs = listLogs();
  const plans = listPlans();

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        eyebrow="WORKSPACE SETTINGS"
        title="设置与数据"
        description="检查 AI 配置、本地数据库状态，并导出完整学习数据作为备份。"
      />

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-start justify-between border-b border-line/30 p-6">
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-canvas/70 text-sky">
                  <Bot className="size-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">
                    AI 学习陪练
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-moss/55">
                    OpenAI-compatible 接口，Key 只在服务端使用。
                  </p>
                </div>
              </div>
              <Badge tone={config.configured ? "green" : "amber"}>
                {config.configured ? "已配置" : "未配置"}
              </Badge>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <SettingRow
                icon={KeyRound}
                label="API Key"
                value={config.apiKey ? "已安全设置" : "未设置"}
              />
              <SettingRow
                icon={Sparkles}
                label="模型"
                value={config.model}
              />
              <SettingRow
                icon={ServerCog}
                label="接口地址"
                value={config.baseUrl}
                wide
              />
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-gold/20 text-ink">
                <ListChecks className="size-[18px]" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  5 步配置 AI
                </h2>
                <p className="mt-0.5 text-[10px] text-moss/45">
                  不需要把 Key 填进网页，也不要把它写进数据库
                </p>
              </div>
            </div>
            <ol className="space-y-4">
              <SetupStep
                number="1"
                title="准备三个值"
                body="从模型服务商控制台找到 API Key、兼容 Chat Completions 的接口地址，以及你要使用的模型名称。"
              />
              <SetupStep
                number="2"
                title="打开项目根目录"
                body="在 PowerShell 中进入包含 package.json 的文件夹，执行下面的命令，从示例复制出本机配置文件。"
              >
                <CodeBlock>Copy-Item .env.example .env.local</CodeBlock>
              </SetupStep>
              <SetupStep
                number="3"
                title="填写三个变量"
                body="用记事本或编辑器打开 .env.local，把三个等号后面的内容替换成第 1 步得到的值。不要加引号，等号两边不要留空格。"
              >
                <CodeBlock>{`AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=你的_API_Key
AI_MODEL=gpt-4.1-mini`}</CodeBlock>
              </SetupStep>
              <SetupStep
                number="4"
                title="重启站点"
                body="环境变量只在服务启动时读取。回到运行站点的 PowerShell，按 Ctrl+C 停止后重新执行："
              >
                <CodeBlock>npm.cmd run dev</CodeBlock>
              </SetupStep>
              <SetupStep
                number="5"
                title="回来检查状态"
                body="刷新这个页面，上方 AI 状态应显示“已配置”。若仍显示未配置，先检查文件是否确实名为 .env.local，并确认它和 package.json 在同一层。"
              />
            </ol>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-canvas px-4 py-3 text-[10px] leading-5 text-moss/55">
                <strong className="text-ink">官方 OpenAI：</strong>
                <br />
                接口地址通常填 https://api.openai.com/v1
              </div>
              <div className="rounded-xl bg-canvas px-4 py-3 text-[10px] leading-5 text-moss/55">
                <strong className="text-ink">其他兼容服务：</strong>
                <br />
                填服务商提供的 OpenAI-compatible Base URL 和模型名。
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-success/15 text-success">
                <FolderLock className="size-[18px]" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  数据安全
                </h2>
                <p className="mt-0.5 text-[10px] text-moss/45">
                  本地 SQLite · 不依赖云端也能使用
                </p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <DataCount label="学习任务" value={tasks.length} />
              <DataCount label="学习笔记" value={logs.length} />
              <DataCount label="计划预览" value={plans.length} />
            </div>
            <div className="mt-5 flex flex-col gap-4 border-t border-line/30 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-xs leading-5 text-moss/55">
                定期导出一份 JSON 备份。浏览器数据库文件位于项目的 data
                目录，数据库文件不会被提交到 Git。
              </p>
              <a
                href="/api/export"
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                <Download className="size-3.5" />
                导出全部数据
              </a>
            </div>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card id="ai-setup" className="border-line/30 bg-gradient-to-br from-abyss to-sky p-6 text-white">
            <CircleAlert className="size-5 text-gold" />
            <h2 className="mt-5 font-display text-xl font-bold">没有 AI 也能记笔记</h2>
            <p className="mt-3 text-xs leading-6 text-white/50">
              任务、目录、富文本、图片和荧光标注都保存在本地。只有确认笔记后的知识分析、出题和追问需要 AI Key。
            </p>
          </Card>
          <Card className="p-5">
            <h3 className="font-display text-lg font-bold text-ink">当前版本</h3>
            <div className="mt-4 space-y-3 text-xs text-moss/55">
              <p className="flex items-center justify-between">
                <span>产品版本</span>
                <span className="font-semibold text-abyss">v1.0</span>
              </p>
              <p className="flex items-center justify-between">
                <span>数据存储</span>
                <span className="font-semibold text-abyss">SQLite</span>
              </p>
              <p className="flex items-center justify-between">
                <span>AI 状态</span>
                <span className="font-semibold text-abyss">
                  {config.configured ? "可用" : "等待配置"}
                </span>
              </p>
            </div>
          </Card>
          <Link
            href="/"
            className="block rounded-2xl border border-dashed border-line/50 px-5 py-4 text-center text-xs font-semibold text-moss/70 hover:border-sky/60 hover:text-sky"
          >
            <CheckCircle2 className="mx-auto mb-2 size-4" />
            返回学习工作台
          </Link>
        </aside>
      </div>
    </PageContainer>
  );
}

function SettingRow({
  icon: Icon,
  label,
  value,
  wide,
}: {
  icon: typeof KeyRound;
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl bg-canvas/70 px-4 py-3 ${wide ? "sm:col-span-2" : ""}`}
    >
      <p className="flex items-center gap-1.5 text-[9px] font-semibold tracking-wide text-moss/40">
        <Icon className="size-3" />
        {label}
      </p>
      <p className="mt-1 truncate text-xs font-medium text-ink">{value}</p>
    </div>
  );
}

function DataCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line/30 bg-paper/45 p-4">
      <p className="font-display text-2xl font-bold text-abyss">{value}</p>
      <p className="mt-1 text-[10px] text-moss/45">{label}</p>
    </div>
  );
}

function SetupStep({
  number,
  title,
  body,
  children,
}: {
  number: string;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky text-[11px] font-bold text-white">
        {number}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="mt-1 text-xs leading-6 text-moss/55">{body}</p>
        {children}
      </div>
    </li>
  );
}

function CodeBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-xl bg-ink px-4 py-3 text-[11px] leading-6 text-white/80">
      <code>{children}</code>
    </pre>
  );
}
