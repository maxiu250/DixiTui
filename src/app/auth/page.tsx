import { Radio, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getAuthState } from "@/lib/auth";
import { safeNextPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "登录 / 注册",
  description:
    "以普通市民或机构公关的身份加入迪西推，浏览城市日常与机构公告。",
};

interface AuthPageProps {
  searchParams: Promise<{ next?: string | string[]; mode?: string | string[] }>;
}

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);
  const rawMode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const initialMode = rawMode === "register" ? "register" : "login";
  const auth = await getAuthState();

  if (auth.configured && auth.user) {
    redirect(auth.isApproved ? nextPath : "/pending");
  }

  return (
    <div className="mx-auto w-full max-w-[1000px] px-4 py-5 sm:px-6 sm:py-8 lg:py-10">
      <div className="overflow-hidden rounded-[28px] border border-black/[0.055] bg-white shadow-card lg:grid lg:grid-cols-[1.02fr_0.98fr]">
        <section className="city-grain relative overflow-hidden bg-midnight px-5 pb-7 pt-6 text-white sm:px-8 sm:pb-9 sm:pt-8 lg:flex lg:min-h-[690px] lg:flex-col lg:px-10 lg:py-11">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(215,168,74,0.18),transparent_66%)]"
          />
          <div
            aria-hidden="true"
            className="absolute -left-24 bottom-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(110,151,205,0.14),transparent_68%)]"
          />

          <div className="relative z-10 flex items-center gap-2.5">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-[10px] border border-white/15 bg-white/[0.05]">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
            </span>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.08em] text-white/90">
                迪西推
              </p>
              <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.25em] text-white/35">
                DiXi Tui · 非官方 DC 同人角色扮演社区
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-9 sm:mt-12 lg:mt-auto lg:pb-8 lg:pt-16">
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-signal/70" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-signal/90">
                致我们那些日常与非日常。
              </p>
            </div>
            <h1 className="text-balance mt-3 max-w-sm text-[30px] font-semibold leading-[1.24] tracking-[-0.035em] sm:text-[36px] lg:text-[40px]">
              写点高大上的
              <br />
              但是写不出来，先占位吧。
            </h1>
            <p className="mt-4 max-w-sm text-[12px] leading-6 text-white/55 sm:text-[13px]">
              这里属于每个被多元宇宙与超级英雄影响的普通路人。
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {[
                ["哥谭", "#8EA0B4"],
                ["大都会", "#79A6F0"],
                ["星城", "#78B98C"],
                ["中心城", "#E58A8A"],
              ].map(([label, color]) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-1 text-[10px] text-white/60"
                >
                  <span
                    className="h-1 w-1 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {label}
                </span>
              ))}
              <span className="text-[10px] text-white/30">+ 4 个频道</span>
            </div>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap gap-2 lg:mt-0">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.04] px-2.5 py-1.5 text-[10px] text-white/45">
              <ShieldCheck className="h-3 w-3 text-signal/80" />
              审核制
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.04] px-2.5 py-1.5 text-[10px] text-white/45">
              <Radio className="h-3 w-3 text-signal/80" />
              角色扮演
            </span>
          </div>

          <div className="relative z-10 mt-6 border-t border-white/10 pt-4 lg:mt-7">
            <p className="text-[10px] font-medium leading-5 text-white/45">
              本站为非官方 DC 同人角色扮演社区，禁止以已知 DC 角色第一人称发言与不友好评论。
            </p>
          </div>

          <svg
            aria-hidden="true"
            viewBox="0 0 520 150"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[125px] w-full opacity-[0.16]"
          >
            <defs>
              <linearGradient id="skyline-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d7a84a" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#d7a84a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 150 V92 H26 V70 H48 V102 H74 V58 H96 V84 H118 V46 H144 V76 H164 V64 H190 V98 H218 V52 H244 V80 H266 V38 H292 V70 H316 V88 H344 V56 H370 V78 H398 V48 H424 V92 H450 V66 H474 V104 H498 V82 H520 V150Z"
              fill="url(#skyline-fade)"
            />
            <g fill="#ffffff" opacity="0.18">
              <rect x="80" y="73" width="5" height="3" />
              <rect x="90" y="73" width="5" height="3" />
              <rect x="80" y="82" width="5" height="3" />
              <rect x="124" y="62" width="5" height="3" />
              <rect x="134" y="62" width="5" height="3" />
              <rect x="222" y="65" width="5" height="3" />
              <rect x="232" y="65" width="5" height="3" />
              <rect x="274" y="51" width="5" height="3" />
              <rect x="284" y="51" width="5" height="3" />
              <rect x="350" y="70" width="5" height="3" />
              <rect x="360" y="70" width="5" height="3" />
            </g>
          </svg>
        </section>

        <section className="bg-[#f8f9fa] px-5 py-6 sm:px-8 sm:py-8 lg:flex lg:items-center lg:px-10 lg:py-11">
          <div className="w-full">
            <AuthForm
              configured={auth.configured}
              nextPath={nextPath}
              initialMode={initialMode}
            />
          </div>
        </section>
      </div>

      <div className="mt-4 flex flex-col items-center justify-between gap-2 px-1 sm:flex-row">
        <p className="text-[10px] text-ink-300">
          这是一个同人角色扮演小游戏。本网站与 DC Comics公司无任何官方关联。
        </p>
        <p className="text-[10px] text-ink-300">
          请以普通市民或机构公关的身份参与。
        </p>
      </div>
    </div>
  );
}
