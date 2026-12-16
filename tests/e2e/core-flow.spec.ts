import { expect, test } from "@playwright/test";

test("first-run home and navigation are usable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "笔记工作台",
  );
  await expect(page.getByText("学迹", { exact: true }).first()).toBeVisible();

  await page.getByRole("link", { name: "学习空间" }).first().click();
  await expect(page).toHaveURL(/\/tasks/);
  await expect(
    page.getByRole("heading", { name: "学习空间", exact: true }),
  ).toBeVisible();
});

test("notebook tree, rich note and archive flow persists", async ({ page }) => {
  const suffix = Date.now().toString().slice(-6);
  const taskName = `E2E 笔记空间 ${suffix}`;
  const noteTitle = `BM25 检索笔记 ${suffix}`;
  const noteContent = "BM25 通过词频和逆文档频率计算相关度。我还需要验证参数 k1 对排序结果的影响。";

  await page.goto("/tasks/new");
  await page.getByLabel("学习空间名称").fill(taskName);
  await page
    .getByLabel("学习目标")
    .fill("理解检索排序，并把关键推导与截图沉淀成可复习的笔记。");
  await page.getByLabel("一级目录名称").fill("检索基础");
  await page.getByRole("button", { name: "创建学习空间" }).click();

  await expect(page.getByRole("heading", { name: taskName })).toBeVisible();
  await expect(page.getByText("检索基础", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("笔记目录", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "新建笔记" }).first().click();
  await page.getByLabel("笔记标题").fill(noteTitle);
  await page.getByRole("textbox", { name: "笔记正文" }).fill(noteContent);
  await page.getByRole("button", { name: "保存笔记" }).click();

  await expect(
    page.getByRole("heading", { name: noteTitle }),
  ).toBeVisible();
  await expect(page.getByText(noteContent, { exact: true })).toBeVisible();
  await expect(page.getByText("确认内容无误后，再交给 AI")).toBeVisible();

  await page.getByRole("link", { name: "全部笔记" }).first().click();
  await expect(page.getByText(noteTitle).first()).toBeVisible();
});

test("local plan can be edited and confirmed into a task", async ({ page }) => {
  const suffix = Date.now().toString().slice(-6);
  const topic = `E2E 规划主题 ${suffix}`;

  await page.goto("/plans/new");
  await page.getByLabel("想学习的领域").fill(topic);
  await page.getByLabel("当前基础").fill("有基础编程经验，但没有接触过这个领域。");
  await page.getByLabel("每周投入").fill("5 小时");
  await page.getByLabel("目标日期").fill("2027-02-28");
  await page.getByRole("button", { name: /生成可编辑骨架|生成计划预览/ }).click();

  await expect(page.getByText("可编辑预览")).toBeVisible();
  await expect(page.getByLabel("阶段名称").first()).toHaveValue("建立全景");
  await page.getByRole("button", { name: /加入学习空间|加入学习进度/ }).click();

  await expect(page.getByText("笔记目录", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: topic })).toBeVisible();
});
