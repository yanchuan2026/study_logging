"use client";

import {
  Bold,
  Eraser,
  Highlighter,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Pilcrow,
  Underline,
} from "lucide-react";
import {
  type ClipboardEvent,
  type DragEvent,
  useRef,
  useState,
} from "react";

const highlightColors = [
  { value: "#f8e79d", label: "黄色" },
  { value: "#cfe9bb", label: "绿色" },
  { value: "#f5c7c0", label: "粉色" },
];

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("图片读取失败。"));
    reader.readAsDataURL(file);
  });
}

async function compressImage(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("只能插入图片文件。");
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error("原图不能超过 12 MB。");
  }
  if (file.type === "image/gif" && file.size <= 3 * 1024 * 1024) {
    return readFile(file);
  }

  const source = await readFile(file);
  const image = new Image();
  image.src = source;
  await image.decode();
  const maxWidth = 1600;
  const scale = Math.min(1, maxWidth / image.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("浏览器无法处理这张图片。");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.82);
}

export function RichNoteEditor({
  initialHtml,
  initialText,
}: {
  initialHtml: string;
  initialText: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const htmlRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState("");
  const [plainLength, setPlainLength] = useState(initialText.length);

  function syncValue() {
    const editor = editorRef.current;
    if (!editor) return;
    if (htmlRef.current) htmlRef.current.value = editor.innerHTML;
    if (textRef.current) textRef.current.value = editor.innerText;
    setPlainLength(editor.innerText.trim().length);
  }

  function focusEditor() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (selection && selection.rangeCount === 0) {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection.addRange(range);
    }
  }

  function run(command: string, value?: string) {
    focusEditor();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command, false, value);
    syncValue();
  }

  async function insertImage(file: File) {
    try {
      setImageError("");
      const dataUrl = await compressImage(file);
      focusEditor();
      document.execCommand("insertImage", false, dataUrl);
      syncValue();
    } catch (error) {
      setImageError(
        error instanceof Error ? error.message : "图片插入失败，请重试。",
      );
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const image = [...event.clipboardData.items].find((item) =>
      item.type.startsWith("image/"),
    );
    const file = image?.getAsFile();
    if (!file) return;
    event.preventDefault();
    void insertImage(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    const file = [...event.dataTransfer.files].find((item) =>
      item.type.startsWith("image/"),
    );
    if (!file) return;
    event.preventDefault();
    void insertImage(file);
  }

  return (
    <div>
      <input
        ref={htmlRef}
        type="hidden"
        name="contentHtml"
        defaultValue={initialHtml}
      />
      <input
        ref={textRef}
        type="hidden"
        name="content"
        defaultValue={initialText}
      />
      <div className="sticky top-3 z-20 mb-3 flex flex-wrap items-center gap-1 rounded-2xl border border-line/40 bg-paper/95 p-2 shadow-card backdrop-blur">
        <ToolbarButton label="粗体" onClick={() => run("bold")}>
          <Bold className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="斜体" onClick={() => run("italic")}>
          <Italic className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="下划线" onClick={() => run("underline")}>
          <Underline className="size-4" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-line/35" />
        <ToolbarButton label="正文" onClick={() => run("formatBlock", "p")}>
          <Pilcrow className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="项目列表" onClick={() => run("insertUnorderedList")}>
          <List className="size-4" />
        </ToolbarButton>
        <ToolbarButton label="编号列表" onClick={() => run("insertOrderedList")}>
          <ListOrdered className="size-4" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-line/35" />
        <span className="flex items-center gap-1 rounded-lg px-1.5 py-1 text-[10px] font-semibold text-moss/45">
          <Highlighter className="size-3.5" />
          荧光笔
        </span>
        {highlightColors.map((color) => (
          <button
            key={color.value}
            type="button"
            title={`${color.label}荧光标注`}
            aria-label={`${color.label}荧光标注`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run("hiliteColor", color.value)}
            className="size-7 rounded-full border-2 border-white ring-1 ring-line/60"
            style={{ backgroundColor: color.value }}
          />
        ))}
        <ToolbarButton
          label="清除格式"
          onClick={() => run("removeFormat")}
        >
          <Eraser className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="插入图片"
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus className="size-4" />
        </ToolbarButton>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void insertImage(file);
            event.target.value = "";
          }}
        />
        <span className="ml-auto pr-2 text-[10px] text-moss/35">
          {plainLength} 字
        </span>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="笔记正文"
        data-placeholder="写下概念、例子、推导过程或仍然不懂的问题。也可以直接粘贴截图。"
        className="note-editor paper-grid min-h-[420px] rounded-[1.4rem] border border-line/40 bg-paper/55 px-6 py-6 text-[15px] leading-8 text-ink outline-none transition focus:border-sky/60 focus:bg-paper/80 sm:px-8"
        dangerouslySetInnerHTML={{ __html: initialHtml }}
        onInput={syncValue}
        onBlur={syncValue}
        onPaste={handlePaste}
        onDrop={handleDrop}
      />
      {imageError && (
        <p className="mt-2 text-xs text-coral" role="alert">
          {imageError}
        </p>
      )}
      <p className="mt-2 text-[11px] leading-5 text-moss/40">
        支持粘贴截图、拖入图片，以及为选中文字添加荧光色。图片会在浏览器中压缩后保存到本地。
      </p>
    </div>
  );
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-lg text-moss/75 hover:bg-sky/10 hover:text-sky"
    >
      {children}
    </button>
  );
}
