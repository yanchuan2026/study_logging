# 学迹 Study Atlas — Project Memory

本文件保存跨对话可复用的项目事实。它区分用户确认的决定、AI 建议、已制作成果、实际验收和仍待确认的问题。历史条目中的“当时状态”不能覆盖较新的文件检查或运行结果。

状态标记：

- **用户确认**：用户在当前项目对话中明确表达的决定或约束。
- **已制作·待验收**：当前代码或文件已经存在，但尚无用户对成果的明确验收。
- **已验证**：有本轮运行结果或可追溯测试记录支持的结论。
- **AI 建议·待确认**：由文档、实现或 AI 推导出的建议，用户尚未批准。
- **待确认**：证据不足，或需要用户选择。
- **已失效**：被后续事实或决定替代，仅保留用于追溯。

## 当前快照

快照日期：2026-12-06。以下事实来自笔记中心改版后的目录、源码、配置、运行状态和测试记录检查。

| 项目 | 当前结论 | 状态 | 来源 |
|---|---|---|---|
| 产品 | 一个本地优先的学习笔记网站，围绕“学习空间 → 多级目录 → 笔记 → 确认与检验”组织知识 | 用户确认＋已制作·待验收 | 用户本轮要求、`README.md`、`src/app/page.tsx`、`src/lib/db/schema.ts` |
| 运行位置 | `C:\Users\luxu_\OneDrive\文档\ChatGPT\学习进度记录`，仍位于 OneDrive 同步根内 | 已验证 | 当前工作目录、文件系统检查 |
| 技术栈 | Next.js 16.5.0、React 19、TypeScript、Tailwind CSS、SQLite、Drizzle ORM、better-sqlite3 | 已验证 | `package-lock.json`、`package.json`、`next.config.ts` |
| 页面 | 笔记工作台、学习空间、全部笔记、计划、设置，以及目录树、图文笔记、确认分析和检验详情 | 已制作·待验收 | `src/app/`、`src/components/note-tree.tsx`、`src/components/forms/rich-note-editor.tsx` |
| 数据 | 默认数据库 `data/study-atlas.db` 已完成真实旧表追加列升级；旧笔记标题由正文首行无损回填，未分析旧笔记回到待确认；升级前备份位于 `data/study-atlas.backup-20261206-before-notebooks.db` | 已验证（真实库） | `src/lib/db/index.ts`、真实库列检查、备份文件 |
| AI | OpenAI-compatible Chat Completions；确认笔记后提取知识框架、知识点和重点提问方向，再支持出题、知识框架、连续追问 | 已制作·待验收 | `src/lib/ai/provider.ts`、`src/actions/ai.ts` |
| AI 环境 | 当前未发现 `.env.local` 或 `.env`，因此不能判定在线 AI 调用可用 | 已验证 | 根目录文件检查 |
| 运行状态 | 开发服务器已恢复监听 `localhost:3000`；真实旧任务、旧笔记详情和编辑页均返回 200 | 已验证 | 2026-12-06 进程、端口与 HTTP 检查 |
| 测试记录 | 本轮 `typecheck` 通过，Vitest 7/7 通过，Playwright 3/3 通过 | 已验证 | 2026-12-06 本轮命令输出、`tests/` |
| Git | 分支为 `main`，没有任何提交；当前源码与文档均为未跟踪文件 | 已验证 | `git status`、`git log` |
| OneDrive | 用户因持续同步与电脑资源不足已退出 OneDrive；项目路径尚未迁移 | 用户确认＋已验证 | 用户说明、本轮路径检查 |
| 文档 | `README.md` 与 `PROJECT_MEMORY.md` 已同步到笔记中心产品定义 | 已验证 | 本轮文件操作 |

### 当前页面与能力

| 路由 | 已制作内容 | 状态 | 来源 |
|---|---|---|---|
| `/` | 笔记工作台、最近笔记、学习空间和最近知识框架，不再展示时长/连续天数 | 已制作·待验收 | `src/app/page.tsx`、`src/lib/db/queries.ts` |
| `/tasks`、`/tasks/new` | 创建学习空间和一级目录、使用中/归档/全部视图 | 已制作·待验收 | `src/app/tasks/`、`src/actions/tasks.ts` |
| `/tasks/[id]` | 树形多级目录、子目录与子笔记入口、最近笔记、归档/重开 | 已制作·待验收 | `src/app/tasks/[id]/page.tsx`、`src/components/note-tree.tsx` |
| `/logs/new`、`/history` | 创建图文/高亮笔记、选择目录和上级笔记；全部笔记按学习空间筛选 | 已制作·待验收 | `src/app/logs/new/page.tsx`、`src/app/history/page.tsx`、`src/actions/logs.ts` |
| `/logs/[id]`、`/logs/[id]/edit` | 富文本与图片展示、编辑、用户确认、AI 知识分析、出题/框架/追问历史 | 已制作·待验收 | `src/app/logs/`、`src/actions/ai.ts`、`src/components/forms/rich-note-editor.tsx` |
| `/plans`、`/plans/new` | 计划列表、AI 或本地模板生成计划预览 | 已制作·待验收 | `src/app/plans/`、`src/lib/ai/provider.ts` |
| `/plans/[id]` | 编辑计划、导入整份或第一阶段为任务，防止重复导入 | 已制作·待验收 | `src/app/plans/[id]/page.tsx`、`src/actions/plans.ts` |
| `/settings` | AI 状态、5 步配置说明、数据计数、版本信息、全量 JSON 导出 | 已制作·待验收 | `src/app/settings/page.tsx`、`src/app/api/export/route.ts` |
| `/api/health` | 返回数据库可用与时间戳 | 已验证 | `src/app/api/health/route.ts`；本轮返回 `ok: true` |

### 当前设计语言

全站视觉已按用户确认的三张异世界参考图改为：雾蓝背景 `#d8e8e9`、深海军蓝主体 `#1b3a4d`、羊皮纸卡片 `#e4d8c2`、天空蓝交互色 `#23649c`、旧金强调色 `#9e8b54`，并保留响应式侧栏/底部导航。标题使用 `Noto Serif SC`，正文使用 `Noto Sans SC`。

页面结构、业务逻辑、数据库和 API 未因视觉改版发生变化。旧的米白、森林绿和青柠主题已失效。无障碍和完整视觉验收仍待用户确认。

来源：用户提供的三张截图、`tailwind.config.ts`、`src/app/globals.css`、`src/components/`。状态：**已制作·待验收**。

## 已确认决定及原因

| 决定 | 原因或范围 | 状态 | 来源 |
|---|---|---|---|
| 维持当前“第一版”作为现有产品基线 | 用户当前需要读取并整理这一版的项目上下文，而非重做产品 | 用户确认 | 本轮用户要求；现有 `README.md` 与源码 |
| 项目记忆拆为 `AGENTS.md` 和 `PROJECT_MEMORY.md` | 前者提供新对话入口，后者保存快照、决定、验收与历史 | 用户确认 | 本轮用户要求 |
| 本轮只整理两份文档 | 不修改产品代码、素材或部署配置 | 用户确认 | 本轮用户要求 |
| 退出 OneDrive | 用户反馈持续上传和电脑内存不足；退出是当前采取的操作 | 用户确认 | 用户说明；当前进程检查未发现 OneDrive |
| 项目仍保留在原文件夹 | 本轮没有执行目录迁移，代码和数据仍在 OneDrive 路径内 | 已验证 | 当前工作目录 |
| 继续保留 Next.js 自动 Agent 规则 | `next dev` 会自动重加规则；删除只会重新产生改动 | 用户确认＋项目规则 | 原 `AGENTS.md`、安装版 Next.js 文档 |
| 产品中心改为记录笔记，而不是记录进度 | 学习空间用于建立边界，目录用于组织知识，笔记是主要产出 | 用户确认 | 本轮用户要求 |
| 保存笔记与 AI 调用分离 | 笔记先保存，用户确认后才让 LLM 读取知识点并准备问题 | 用户确认 | 本轮用户要求 |
| 三种检验方式 | 出题检验、提取知识框架、连续追问；旧“今日复盘”不再作为新产品入口 | 用户确认 | 本轮用户要求 |
| 删除页面中的进度与时间信息 | 只保留学习空间开始时间；旧数据库字段为兼容保留但不展示 | 用户确认＋已制作 | 本轮用户要求、当前页面 |
| API 配置必须使用简单分步教程 | 设置页提供 5 步说明，避免让用户直接面对环境变量 | 用户确认＋已制作 | 本轮用户要求、`src/app/settings/page.tsx` |
| 全站采用剑与魔法异世界视觉 | 使用三张参考图提取的雾蓝、深海军蓝、羊皮纸、天空蓝、旧金色板，限制界面文案为功能所需 | 用户确认＋已制作·待验收 | 用户本轮要求、三张参考截图、`tailwind.config.ts`、`src/app/globals.css` |
| 字体使用 `Noto Serif SC` + `Noto Sans SC` | 标题采用用户选择的衬线字体，正文保持无衬线可读性 | 用户确认 | 用户本轮确认 |

## AI 建议与尚需确认的产品决定

| 建议或问题 | 当前状态 | 原因 | 来源 |
|---|---|---|---|
| 把项目移出 OneDrive 同步根，例如 `C:\dev\study-atlas` | AI 建议·待确认 | 可避免 `.next`、`node_modules`、SQLite WAL 反复触发云同步；会改变项目路径，需用户批准 | 本轮文件路径、`README.md` 数据说明 |
| 为源码建立 Git 首次提交或远程备份 | AI 建议·待确认 | 当前没有提交，无法从版本历史恢复旧状；是否提交/推送需用户决定 | `git status`、`git log` |
| 正式部署时迁移 PostgreSQL | AI 建议·待确认 | 现有 README 认为本地 SQLite 不适合多实例写入；当前没有部署需求确认 | `README.md` 数据章节 |
| 修复 `lint` 脚本为 Next.js 16 支持的 ESLint CLI | AI 建议·待确认 | 现有 `next lint` 命令已在 Next.js 16 移除；修复会改 `package.json` 或配置，超出本轮文档范围 | `package.json`、`node_modules/next/dist/docs/app/api-reference/config/eslint.md` |
| 是否配置在线 AI、使用哪家兼容服务和模型 | 待确认 | 当前没有 `.env.local`；不能替用户决定账号、费用、数据和模型 | 根目录、`src/lib/ai/provider.ts` |
| 是否验收当前视觉、移动端体验和无障碍 | 待确认 | 本轮只做 HTTP 冒烟，不影响视觉设计判断 | 页面源码；尚无用户验收记录 |

## 制作与验收状态

### 已验证

| 项目 | 证据 | 范围与限制 |
|---|---|---|
| 数据库健康 | 2026-12-05 本轮 `GET /api/health` 返回 `ok: true`、`database: available` | 只证明当前服务器可连接数据库 |
| 主要页面冒烟 | `/`、`/tasks`、`/history`、`/plans`、`/settings`、`/tasks/new`、`/logs/new`、`/plans/new` 均返回 HTTP 200 | 不覆盖详情页、表单提交、移动端和视觉效果 |
| 开发服务器可启动 | 使用 `npm.cmd run dev` 启动至 `localhost:3000` | 关闭服务后网站会下线；不是静态部署 |
| E2E 历史记录 | `test-results/.last-run.json` 为 `{"status":"passed","failedTests":[]}` | 记录时间为 2026-12-05 11:29；不能证明之后所有改动仍通过 |
| 本轮 TypeScript 检查 | 2026-12-06 `npm.cmd run typecheck` 退出码 0 | 证明类型一致，不证明浏览器交互 |
| 本轮单元测试 | `npm.cmd run test`：2 个文件、7 个测试全部通过 | 覆盖旧工具函数和笔记 HTML 清洗/纯文本/分析解析 |
| 本轮 E2E | `npm.cmd run test:e2e`：3 个测试全部通过 | 使用 `data/study-atlas.e2e.db`，覆盖首页导航、空间/目录/笔记/历史、计划导入 |
| 本轮生产构建 | 设置 `DATABASE_FILE=study-atlas.e2e.db` 后 `npm.cmd run build` 成功 | Next.js 16.5.0 编译、TypeScript、页面数据收集与静态生成全部通过 |
| 真实旧库升级 | 五张表升级前后数量一致；`stages.parent_id` 与 `study_logs` 新增列存在；`PRAGMA integrity_check` 返回 `ok` | 备份后执行在线升级；`/`、`/tasks`、`/history`、`/settings`、旧任务页、旧笔记详情/编辑页均返回 200 |
| 异世界主题改版 | TypeScript 通过；Vitest 7/7；Playwright 3/3；隔离库生产构建通过；桌面与移动端截图已检查 | 只改视觉 token、样式、组件色值和装饰文案，未改页面结构、业务、数据层或 API |

### 已制作但待验收

- 学习空间、多级目录、图文/荧光笔记和全部笔记筛选。
- 笔记编辑、保存后确认、知识分析与三种检验。
- 计划生成、编辑、预览、导入为任务。
- AI 出题、知识框架、连续追问及历史保留。
- 全量 JSON 导出。
- 桌面侧栏、移动底部导航和现有视觉系统。

来源：对应页面、Server Actions、查询和测试文件；`README.md` 也把这些列为已实现。状态：**已制作·待验收**。

### 尚未验证或当前不可判定

- 在线 AI 实际响应、模型质量和错误恢复：当前未发现 AI 环境文件。
- 真实数据库首次打开时的追加列升级：本轮没有主动请求真实站点页面；E2E 已在独立库验证同一升级代码。
- 在线 AI 的真实模型响应仍未验证。
- 所有详情页、表单异常路径、移动端布局、键盘操作和可访问性：未做完整验收。
- 部署、域名、HTTPS、真实用户隔离和远程数据库：项目中没有部署配置证据。
- Lint：现有脚本与 Next.js 16 不兼容，当前应视为不可用而不是通过。

## 已确认的踩坑与约束

| 问题 | 当前结论 | 状态 | 来源 |
|---|---|---|---|
| OneDrive 持续同步 | 项目位于同步根；OneDrive 不遵守 `.gitignore`，生成目录和 SQLite WAL 都会触发扫描/上传 | 用户确认＋已验证 | 用户说明；`node_modules` 约 485.8 MB、`.next` 约 289.8 MB；`README.md` |
| 网站“打不开” | 常见原因是开发服务器停止，不一定是文件丢失；需检查端口 3000 和进程 | 已验证 | 本轮先观察到连接拒绝，重启后页面恢复 |
| `npm run dev` 被拦截 | 当前 PowerShell 阻止 `npm.ps1`；使用 `npm.cmd run dev` | 已验证 | 本轮启动记录 |
| Next.js 16 `next lint` 已移除 | `package.json` 仍写着 `next lint`，不能作为有效验收 | 已验证 | 安装版 Next.js ESLint 文档 |
| SQLite 多实例风险 | WAL 模式不能消除多写入实例的数据竞争；README 明确不建议两个应用实例同时写 | AI 建议·待确认 | `src/lib/db/index.ts`、`README.md` 数据章节 |
| 开发文件污染同步/版本控制 | `.next`、`node_modules`、测试产物、`.env.local`、`data/` 不应提交；`data/` 也不能当缓存删除 | 已验证 | `.gitignore`、目录检查 |
| Next.js 规则自动重加 | 删除 `nextjs-agent-rules` 和 `nextjs-agent-upgrade` 区块会被 `next dev` 重新生成 | 用户确认＋项目规则 | 原 `AGENTS.md`、安装版 `generate-agent-files.js` 规则说明 |
| 无 Git 历史 | 当前所有源码未提交；不能用 `git checkout` 等方式恢复“第一版” | 已验证 | `git status`、`git log` |
| 旧库升级必须先补列再建索引 | `CREATE TABLE IF NOT EXISTS` 不会给旧表加列；若初始化 SQL 先创建 `parent_id` 索引，旧库会在迁移前报 `no such column`。顺序应为补列、再建索引 | 已验证并修复 | 真实库 500 日志、`src/lib/db/index.ts` 当前实现 |
| 旧森林绿/青柠主题不得自动恢复 | 用户已明确选择异世界主题，并以三张截图和确认色板取代旧设计约束 | 用户确认 | 用户本轮要求、更新后的 `AGENTS.md` |

## 下一步边界

以下都不是已授权动作：

- 将项目整体移出 OneDrive。
- 初始化、提交或推送 Git 仓库。
- 删除、清空或迁移 `data/study-atlas.db`。
- 创建或修改 `.env.local`、连接真实 AI 服务。
- 升级 Next.js、修复 `lint` 脚本或增加依赖。
- 部署到云端、购买数据库或更换存储方案。
- 继续做用户已说明会稍后处理的前端整体视觉改版。

需要继续时，先由用户确认目标；任何涉及真实数据、外部服务、目录迁移或不可逆状态的方式都必须单独获得授权。

## 待确认问题

1. 是否现在配置在线 AI；若配置，使用何种兼容服务、模型和数据边界？
2. 前端整体 UI 改版的具体风格与优先级何时开始？
3. 项目是否应永久移出 OneDrive；如果要移动，目标目录和数据处理方式是什么？
4. 是否要建立 Git 仓库首次提交和远程备份？
5. 是否要修复 Next.js 16 下不可用的 `lint` 脚本？

## 制作历史

历史只用于追溯。若与“当前快照”或更晚的验证结果冲突，以较新证据为准。

### 2026-12-06 — 剑与魔法异世界视觉改版

- 从用户提供的三张截图提取并确认雾蓝、深海军蓝、羊皮纸、天空蓝、旧金等色板；字体选择 `Noto Serif SC` 与 `Noto Sans SC`。
- 更新 Tailwind token、全局背景、滚动条、Markdown、笔记编辑区、侧栏、按钮、表单、卡片、徽标和页面级硬编码颜色。
- 删除侧栏提示语录、首页励志标题、英文装饰眉题等非功能文案；页面结构、业务逻辑、数据库和 API 未修改。
- 保留笔记荧光笔的黄、绿、粉三色，因为它们属于编辑功能。
- 状态：**已制作·待验收**。
- 验证：TypeScript 通过；Vitest 7/7；Playwright 3/3；隔离数据库生产构建通过；桌面和移动端截图完成检查。
- 来源：三张参考截图、本轮源码修改和命令输出。

### 2026-12-06 — 笔记中心改版

- 按用户本轮要求，把产品主线从“记录进度”改为“记录笔记”：学习空间、多级目录、图文/荧光笔记、保存后确认、知识分析和三种检验。
- 新增笔记标题、父子关系、富文本 HTML、确认状态、AI 分析 JSON；目录新增父子关系。升级采用追加列，E2E 独立库验证通过。
- 页面移除学习时长、连续天数、进度百分比、目标日期等主线信息，只保留学习空间开始日期。
- API 配置页改为 5 步教程；README 和项目记忆同步更新。
- 状态：**已制作·待验收**。真实用户库尚未主动打开升级，在线 AI 未实际验证。
- 验证：TypeScript 通过；Vitest 7/7；Playwright 3/3；隔离数据库生产构建通过。
- 来源：本轮 `src/`、`tests/`、`README.md`、实际命令输出。

### 2026-12-06 — 真实库兼容升级

- 用户明确授权后，先通过 better-sqlite3 在线备份真实库到 `data/study-atlas.backup-20261206-before-notebooks.db`，再触发 `/api/health` 执行升级。
- 第一次升级发现旧库在创建 `parent_id` 索引时先于追加列，健康接口返回 500。修复初始化顺序后，健康接口恢复 `ok: true`。
- 五张表记录数升级前后一致；`stages`、`study_logs` 新列齐全；旧笔记标题空值数为 0，未分析却标为已确认的旧笔记数为 0；SQLite 完整性检查为 `ok`；主要页面和旧数据详情均返回 200。
- 状态：**已验证**。用户真实笔记未被删除或重建。
- 来源：真实库备份、PRAGMA 检查、HTTP 检查、当前 `src/lib/db/index.ts`。

### 2026-12-05 — 第一版落盘

- 当前磁盘上已存在首版网站源码、数据库模型、AI 集成、测试和说明文档。`README.md` 将其描述为“第一版学习进度网站”。
- 状态：**已制作·待验收**。
- 来源：当前 `src/`、`tests/`、`README.md`；文件时间集中在 2026-12-05 11:12–11:33。

### 2026-12-05 11:29 — E2E 通过记录

- Playwright 最近运行文件记录为通过，覆盖首次进入与导航、任务/记录/历史持久化、本地计划编辑并导入任务。
- 状态：**历史验证**，仅对当时的未提交文件状态有效。
- 来源：`test-results/.last-run.json`、`tests/e2e/core-flow.spec.ts`。

### 2026-12-05 — OneDrive 资源问题

- 用户确认 OneDrive 持续上传导致电脑资源问题，并选择退出 OneDrive。
- 项目仍位于 OneDrive 路径；AI 提出的目录迁移尚未执行。
- 状态：**用户确认**（退出 OneDrive）、**AI 建议·待确认**（项目迁移）。
- 来源：用户说明、当前路径、进程与目录检查。

### 2026-12-05 — 开发服务器恢复

- 检查发现 3000 端口没有监听，随后使用 `npm.cmd run dev` 启动服务。
- 首页恢复，随后 8 个主要入口与数据库健康接口均通过 HTTP 冒烟。
- 状态：**已验证**。
- 来源：本轮进程、端口、HTTP 检查和开发服务器输出。

### 2026-12-05 — 建立项目记忆

- 新增本文件并重写 `AGENTS.md`，把现有 Next.js 自动规则、运行约束、验收边界和待确认事项整理为对话入口。
- 本轮明确不修改产品代码、素材、数据库或部署配置。
- 状态：**用户确认并已完成**。
- 来源：本轮用户要求、最终文件检查和 `git status`。

### 旧结论失效记录

| 旧结论 | 当前替代结论 | 失效原因 | 来源 |
|---|---|---|---|
| 网站停止后只能等待 OneDrive 恢复 | 先检查开发服务器和 3000 端口，OneDrive 退出本身不会保留网页服务 | 本轮实测服务器已停止，重启后恢复 | 本轮端口与 HTTP 检查 |
| `npm run lint` 可作为当前 Next.js 16 的验收命令 | 暂不使用该脚本；迁移 ESLint CLI 前不能视为有效 | 安装版 Next.js 16 文档明确 `next lint` 已移除 | `node_modules/next/dist/docs/app/api-reference/config/eslint.md` |
| 可把 `.gitignore` 当作 OneDrive 排除规则 | `.gitignore` 只影响 Git；OneDrive 仍会同步生成目录 | 用户同步问题与本轮目录消耗证据 | 用户说明、`.gitignore`、目录大小检查 |
