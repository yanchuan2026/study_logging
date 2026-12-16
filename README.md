# 学迹 Study Atlas

一个本地优先的学习笔记网站。学习任务提供顶层边界，多级目录负责组织知识，笔记负责记录真正理解的内容。保存并确认笔记后，AI 可以提取知识框架、知识点和重点提问方向，再通过三种方式检验理解。

## 已实现

- 学习空间与多级目录，可创建子目录和子笔记
- 树形笔记目录，按“任务 → 目录 → 笔记 → 子笔记”组织内容
- 富文本笔记：粗体、斜体、下划线、列表、引用样式与三色荧光标注
- 图片添加：按钮选择、剪贴板粘贴或拖入，浏览器自动压缩
- 笔记先保存、再确认，不会一保存就自动调用 AI
- 确认后由 AI 提取知识框架、知识点、重点追问方向
- 三种检验方式：出题检验、提取知识框架、连续追问
- 旧版纯文本笔记继续兼容，原数据不删除
- SQLite 本地持久化与完整 JSON 导出
- 未配置 AI Key 时仍可创建空间、目录、图文和高亮笔记

学习进度、学习时长、连续记录天数和目标日期不再作为产品主线。数据库中的旧字段会保留用于兼容，页面不再展示或要求填写。

## 技术栈

- Next.js 16 App Router + React 19 + TypeScript
- Tailwind CSS
- SQLite + Drizzle ORM + better-sqlite3
- Zod、react-markdown、date-fns
- Vitest + Playwright

## 本地运行

```powershell
npm.cmd install
npm.cmd run dev
```

打开 `http://localhost:3000`。关闭开发服务器后网页会下线。

## 配置 AI

最清楚的步骤在网站“设置与数据”页面。简要流程：

1. 从模型服务商取得 API Key、OpenAI-compatible Base URL 和模型名称。
2. 在项目根目录执行：

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. 编辑 `.env.local`：

   ```env
   AI_BASE_URL=https://api.openai.com/v1
   AI_API_KEY=你的_API_Key
   AI_MODEL=gpt-4.1-mini
   ```

4. 停止并重新执行 `npm.cmd run dev`。
5. 回到设置页，状态应显示“已配置”。

Key 只在服务端读取，不会发送到浏览器或写入数据库。不要提交 `.env.local`。

## 数据

默认数据库是 `data/study-atlas.db`，已加入 `.gitignore`。这是真实用户数据，不应清空、重建或当作缓存删除。

本次版本会在打开数据库时以追加列的方式兼容升级旧表，不删除旧笔记。Playwright 使用独立的 `data/study-atlas.e2e.db`。

## 验证

```powershell
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
npm.cmd run test:e2e
```

`package.json` 中的 `lint` 仍指向 Next.js 16 已移除的 `next lint`，在迁移到 ESLint CLI 前不作为有效验收。
