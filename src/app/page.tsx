import Image from "next/image";
import Link from "next/link";
import { Compass, NotebookPen, ScrollText } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const entrances: Array<{
  href: string;
  label: string;
  icon: LucideIcon;
  positionClass: string;
  alignmentClass: string;
}> = [
  {
    href: "/logs",
    label: "笔记记录",
    icon: NotebookPen,
    positionClass: "z-20 -translate-x-1/2 -rotate-[5deg]",
    alignmentClass: "items-start text-left",
  },
  {
    href: "/expand",
    label: "拓展学习",
    icon: Compass,
    positionClass: "z-30 rotate-0",
    alignmentClass: "items-center text-center",
  },
  {
    href: "/plan",
    label: "学习计划",
    icon: ScrollText,
    positionClass: "z-10 translate-x-1/2 rotate-[5deg]",
    alignmentClass: "items-end text-right",
  },
];

export default function HomePage() {
  return (
    <div className="fixed inset-0 z-[60] isolate overflow-hidden bg-[#061812] text-[#f4ead1]">
      <div className="absolute inset-0" aria-hidden="true">
        <Image
          src="/images/yanchuan-fantasy.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-110 object-cover blur-[24px]"
        />
        <div className="absolute inset-0 bg-[#071d16]/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#03100c]/25 via-transparent to-[#03100c]/25" />
      </div>

      <h1 className="absolute left-5 top-5 z-40 font-display text-3xl font-semibold tracking-[0.18em] text-[#f4ead1] drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:left-8 sm:top-7 sm:text-4xl">
        言川
      </h1>

      <section
        aria-label="异世界场景"
        className="absolute inset-x-0 top-1/2 z-10 h-[90svh] -translate-y-1/2"
      >
        <Image
          src="/images/yanchuan-fantasy.webp"
          alt="云海之上，飞龙掠过悬崖城堡，两位冒险者站在花坡前"
          fill
          priority
          sizes="100vw"
          className="object-contain"
        />
        <div className="absolute inset-0 bg-[#071915]/[0.06]" />
      </section>

      <nav
        aria-label="主页入口"
        className="absolute bottom-[clamp(1rem,3.5svh,2.5rem)] left-1/2 z-30 grid h-[8.5rem] w-[min(88vw,48.8svh,28.8rem)] -translate-x-1/2 place-items-center sm:h-[9.25rem]"
      >
        {entrances.map(
          ({ href, label, icon: Icon, positionClass, alignmentClass }) => (
          <Link
            key={href}
            href={href}
            className={`col-start-1 row-start-1 flex h-[7.25rem] w-[50%] flex-col justify-between overflow-hidden rounded-sm border border-[#c9a75f]/75 bg-[rgba(8,27,24,0.68)] p-2.5 shadow-md backdrop-blur-md transition duration-200 ease-out hover:z-50 hover:-translate-y-1.5 hover:scale-105 hover:border-[#e4c77c] hover:bg-[rgba(9,30,26,0.76)] hover:shadow-xl focus-visible:z-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4c77c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061812] sm:h-[7.75rem] sm:p-3.5 ${positionClass} ${alignmentClass}`}
          >
            <span className="grid size-8 place-items-center border border-[#c9a75f]/55 bg-[#061812]/30 text-[#d8ba70] sm:size-9">
              <Icon className="size-[18px]" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <span className="whitespace-nowrap font-display text-[15px] font-semibold tracking-[0.04em] text-[#f7edda] sm:text-lg">
              {label}
            </span>
          </Link>
          ),
        )}
      </nav>
    </div>
  );
}
