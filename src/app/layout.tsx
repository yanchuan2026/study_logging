import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "学迹 · 以笔记为中心的知识空间",
    template: "%s · 学迹",
  },
  description: "多级学习笔记、图片与荧光标注，以及基于知识框架的 AI 检验。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth">
      <body>
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  );
}
