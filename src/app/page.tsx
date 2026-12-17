import Image from "next/image";
import Link from "next/link";
import { Noto_Serif_SC } from "next/font/google";
import { Compass, NotebookPen, ScrollText } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const homeSerif = Noto_Serif_SC({
  subsets: ["latin"],
  display: "swap",
});

type Entrance = {
  href: string;
  label: string;
  icon: LucideIcon;
  positionClass: string;
  alignmentClass: string;
};

const entrances: Entrance[] = [
  {
    href: "/logs",
    label: "笔记记录",
    icon: NotebookPen,
    positionClass:
      "z-20 -translate-x-[39.3%] -rotate-[6deg] scale-[0.96] brightness-[0.76]",
    alignmentClass: "items-start text-left",
  },
  {
    href: "/expand",
    label: "拓展学习",
    icon: Compass,
    positionClass: "z-30 rotate-0 scale-[1.04] brightness-100",
    alignmentClass: "items-center text-center",
  },
  {
    href: "/plan",
    label: "学习计划",
    icon: ScrollText,
    positionClass:
      "z-10 translate-x-[39.3%] rotate-[6deg] scale-[0.96] brightness-[0.76]",
    alignmentClass: "items-end text-right",
  },
];

export default function HomePage() {
  return (
    <div className="fixed inset-0 z-[60] isolate overflow-hidden bg-[#061812] text-[#f4ead1]">
      <h1 className="absolute left-5 top-5 z-40 flex items-stretch drop-shadow-[0_4px_16px_rgba(0,0,0,0.7)] sm:left-8 sm:top-7">
        <span
          aria-hidden="true"
          className="w-[2px] bg-gradient-to-b from-[#f0d184]/80 via-[#9e8b54] to-[#f0d184]/15"
        />
        <span
          className={`${homeSerif.className} border-y border-[#d4b56e]/50 bg-[#081813]/55 px-3 py-2 text-3xl font-semibold tracking-[0.16em] text-[#f7edda] backdrop-blur-md sm:px-4 sm:text-4xl`}
        >
          言川
        </span>
      </h1>

      <nav
        aria-label="主页入口"
        className="home-nav absolute bottom-[clamp(1.5rem,6svh,4rem)] left-[clamp(1.25rem,4vw,4.5rem)] z-30 grid h-[11rem] w-[min(82vw,30rem)] place-items-center sm:h-[12.5rem]"
      >
        {entrances.map(
          ({ href, label, icon: Icon, positionClass, alignmentClass }) => (
            <Link
              key={href}
              href={href}
              className={`group/card relative col-start-1 row-start-1 flex h-[9.25rem] w-[56%] flex-col justify-between overflow-hidden rounded-[4px] border border-[#c9a75f]/70 bg-[rgba(9,25,22,0.72)] p-3.5 text-left shadow-lg backdrop-blur-md transition duration-200 ease-out hover:z-50 hover:-translate-y-1.5 hover:scale-[1.05] hover:border-[#e5c77b] hover:bg-[rgba(11,30,26,0.82)] hover:shadow-xl focus-visible:z-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c77b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#061812] group-hover/home-cards:[&:not(:hover)]:opacity-55 group-hover/home-cards:[&:not(:hover)]:brightness-[0.68] sm:h-[10.25rem] sm:p-4 ${positionClass} ${alignmentClass}`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#f0d488] to-transparent transition-transform duration-200 ease-out group-hover/card:scale-x-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-2 size-2.5 border-l border-t border-[#e3c47a]/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-2 size-2.5 border-r border-t border-[#e3c47a]/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-2 size-2.5 border-b border-l border-[#e3c47a]/80"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-2 size-2.5 border-b border-r border-[#e3c47a]/80"
              />

              <span className="relative z-10 grid size-10 place-items-center border border-[#c9a75f]/55 bg-[#061812]/35 text-[#d8ba70] shadow-[inset_0_0_14px_rgba(0,0,0,0.35)] sm:size-11">
                <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
              </span>

              <span
                className={`${homeSerif.className} relative z-10 whitespace-nowrap text-base font-semibold tracking-[0.06em] text-[#f7edda] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-xl`}
              >
                {label}
              </span>
            </Link>
          ),
        )}
      </nav>

      <div className="home-scene absolute inset-0 z-0">
        <Image
          src="/images/sky-castle-wide-clean.png"
          alt="云海之上，飞龙掠过悬崖城堡，两位冒险者站在花坡前"
          fill
          priority
          sizes="100vw"
          className="hidden object-cover lg:block"
        />
        <Image
          src="/images/yanchuan-fantasy.webp"
          alt="云海之上，飞龙掠过悬崖城堡，两位冒险者站在花坡前"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_38%] lg:hidden"
        />
      </div>
    </div>
  );
}
