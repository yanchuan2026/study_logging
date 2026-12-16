import type { Metadata } from "next";
import { Sidebar } from "@/components/sidebar";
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
        <Sidebar />
        <main className="min-h-screen pb-24 lg:ml-[252px] lg:pb-0">
          {children}
        </main>
      </body>
    </html>
  );
}
