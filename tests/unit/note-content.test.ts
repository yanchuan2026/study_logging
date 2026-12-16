import { describe, expect, it } from "vitest";
import {
  htmlToPlainText,
  noteHtml,
  parseNoteAnalysis,
  sanitizeNoteHtml,
} from "../../src/lib/note-content";

describe("note content", () => {
  it("keeps text highlights and local images while removing executable markup", () => {
    const html = sanitizeNoteHtml(
      `<p onclick="steal()">关键词：<span style="background-color: #f8e79d" onmouseover="x()">BM25</span></p>
       <script>alert(1)</script>
       <img src="data:image/png;base64,aGVsbG8=" onerror="x()" alt="排序截图">
       <img src="https://example.com/tracker.png">`,
    );

    expect(html).toContain('style="background-color:#f8e79d"');
    expect(html).toContain('src="data:image/png;base64,aGVsbG8="');
    expect(html).toContain('alt="排序截图"');
    expect(html).not.toContain("script");
    expect(html).not.toContain("onclick");
    expect(html).not.toContain("https://example.com");
  });

  it("turns notes into plain text for search and AI context", () => {
    expect(
      htmlToPlainText(
        "<p>第一段</p><p><span>重点</span></p><img alt=\"示意图\" src=\"data:image/png;base64,aA==\">",
      ),
    ).toBe("第一段\n重点\n[图片：示意图]");
  });

  it("supports legacy text notes and validates AI analysis", () => {
    expect(noteHtml("", "旧笔记\n第二行")).toContain("<p>旧笔记<br>第二行</p>");
    expect(
      parseNoteAnalysis(
        JSON.stringify({
          framework: "## 框架",
          knowledgePoints: ["BM25"],
          questionFocus: ["k1 的作用"],
          analyzedAt: 123,
        }),
      ),
    ).toEqual({
      framework: "## 框架",
      knowledgePoints: ["BM25"],
      questionFocus: ["k1 的作用"],
      analyzedAt: 123,
    });
  });
});
