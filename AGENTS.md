# 学迹 Study Atlas — Agent Entry

本文件是新对话进入本项目时的简短入口。先读 `PROJECT_MEMORY.md` 的“当前快照”，再按任务读取相关实现；项目记忆与本次文件证据冲突时，以较新的文件检查结果为准。

## 项目背景

现有项目是一个本地优先的个人学习进度网站，用“长期学习任务 → 阶段 → 每日记录”组织学习，并在记录上下文中保存 AI 出题、连续追问和复盘。技术栈为 Next.js 16 App Router、React 19、TypeScript、Tailwind CSS、SQLite、Drizzle ORM 和 better-sqlite3。

当前目录位于 OneDrive 同步根内，但用户因同步与电脑资源问题已退出 OneDrive。是否永久迁移项目位置尚未确认。

## 关键目录

- `src/app/`：页面、布局与 API 路由。
- `src/actions/`：任务、记录、计划、AI 对话的 Server Actions。
- `src/lib/db/`：SQLite 初始化、表结构和查询。
- `src/lib/ai/`：OpenAI-compatible 调用与本地计划降级逻辑。
- `src/components/`：页面组件、表单和基础 UI。
- `tests/unit/`、`tests/e2e/`：Vitest 与 Playwright 测试。
- `data/`：本地 SQLite 数据，已忽略，不可当作可重建缓存。
- `README.md`：现有功能、运行和配置说明。
- `PROJECT_MEMORY.md`：决定、验收、风险和制作历史。

## 开始工作时

1. 阅读 `PROJECT_MEMORY.md`，再读 `README.md` 和与任务直接相关的页面、Action、查询及测试。
2. 用 `git status` 检查现有改动；当前仓库没有提交，不能假设可回退。
3. 若任务是修改代码，先读 `node_modules/next/dist/docs/index.md`，再读与改动相关的版本匹配指南，尤其是升级、Server Actions、数据访问和测试文档。
4. 不根据旧对话摘要推断实现；以当前磁盘文件、运行结果和测试记录为准。
5. 修改前确认本地数据、`.env.local`、OneDrive 同步状态等运行边界。

## 运行与验证

当前 Windows PowerShell 环境可能拦截未签名的 `npm.ps1`，优先使用：

```powershell
npm.cmd run dev
```

默认地址为 `http://localhost:3000`。这是开发服务器，不是可直接双击打开的静态网站；关闭服务后页面会下线。

常规验证命令：

```powershell
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
npm.cmd run test:e2e
```

Playwright 使用 `http://127.0.0.1:3100` 和独立的 `data/study-atlas.e2e.db`。不要对同一 SQLite 数据库同时运行多个写入实例。`package.json` 中的 `lint` 仍指向 Next.js 16 已移除的 `next lint`，在迁移到 ESLint CLI 前不得把它视为有效验收。

## 授权边界

- 用户指定的范围决定可写内容；只要求检查或整理时，不修改产品代码、素材、数据、依赖或部署配置。
- 未经明确要求，不执行部署、提交、推送、依赖升级、数据库迁移、批量删除或移动 OneDrive 项目。
- `data/` 是真实学习数据；不得为了调试清空、替换或重建。
- `.env.local` 与 AI Key 属于敏感信息；不读取后回显、不提交、不写入数据库。
- 诊断可做只读检查；涉及结构迁移、外部同步、密钥配置或不可逆操作时必须先确认。

## 修改规范

- 保持 App Router 的服务端/客户端边界；数据库和 AI 调用不得泄漏到浏览器端。
- 数据访问放在 `src/lib/db/`，写操作优先通过 `src/actions/`，外部输入继续使用 Zod 校验。
- 页面数据变更后保留现有 `revalidatePath` 行为；路由参数和查询参数按当前 Next.js 版本异步读取。
- 全站视觉采用用户确认的剑与魔法异世界基调：雾蓝 `#d8e8e9`、深海军蓝 `#1b3a4d`、羊皮纸 `#e4d8c2`、天空蓝 `#23649c`、旧金 `#9e8b54`，并保留响应式侧栏/底部导航。
- 标题字体使用 `Noto Serif SC`，正文字体使用 `Noto Sans SC`。除非用户再次明确要求改版，不恢复旧米白、森林绿和青柠主题。
- 新依赖、数据表或状态值必须有明确需求，并同步更新测试与项目记忆。
- 不修改 `node_modules/`、`.next/`、测试产物或 SQLite WAL 文件来“修复”业务问题。

## 完成标准

- 实现符合用户确认的范围，没有顺手修改无关文件。
- 相关页面、Action、查询和类型保持一致；错误状态与空状态可用。
- 至少运行与风险匹配的验证，并区分“本轮实际运行通过”和“仅存在历史测试记录”。
- 涉及核心任务、记录或计划流程时，优先检查单元测试、E2E、生产构建和数据库健康接口。
- 交付时说明改了哪些文件、验证了什么、未验证什么，以及仍待用户确认的事项。

## 更新项目记忆

在以下情况更新 `PROJECT_MEMORY.md`：

- 用户确认新的产品方向、数据策略、部署方式或外部同步方式。
- 完成一项可验收的功能、修复或架构调整。
- 发现新的稳定约束、重复踩坑或测试/运行风险。
- 旧决定被替代、验收状态改变，或出现需要跨对话保留的开放问题。

更新时保留来源和状态；把被替代的决定标为“已失效”并链接到当前结论，不用历史条目覆盖更新事实。只做文档整理时，不改产品代码。

## 已保留的 Next.js 项目规则

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
