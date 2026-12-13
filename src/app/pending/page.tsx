import {
  Clock3,
  Fingerprint,
  Mail,
  ShieldCheck,
  ShieldX,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConfigNotice } from "@/components/ConfigNotice";
import { RefreshStatusButton } from "@/components/RefreshStatusButton";
import { RoleBadge } from "@/components/RoleBadge";
import { getAuthState } from "@/lib/auth";
import { formatJoinDate } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/env";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "账号审核",
  description: "迪西推账号审核状态。",
};

export default async function PendingPage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto w-full max-w-feed px-4 py-8 sm:px-5">
        <ConfigNotice />
      </div>
    );
  }

  const auth = await getAuthState();

  if (!auth.user) {
    redirect("/auth?next=%2Fpending");
  }

  if (auth.isApproved) {
    redirect("/feed");
  }

  const profile = auth.profile;
  const rejected = profile?.status === "rejected";
  const nickname = profile?.nickname ?? auth.user.email?.split("@")[0] ?? "市民";
  const role = profile?.role ?? "citizen";

  return (
    <div className="mx-auto w-full max-w-feed px-4 py-5 sm:px-5 sm:py-8">
      <div className="relative overflow-hidden rounded-[28px] border border-black/[0.055] bg-white shadow-card">
        <div
          className={cn(
            "relative overflow-hidden border-b px-5 py-7 text-center sm:px-8 sm:py-9",
            rejected
              ? "border-red-100 bg-[linear-gradient(160deg,#fff7f7_0%,#ffffff_68%)]"
              : "border-amber-100 bg-[linear-gradient(160deg,#fffaf0_0%,#ffffff_68%)]",
          )}
        >
          <div
            aria-hidden="true"
            className={cn(
              "absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-2xl",
              rejected ? "bg-red-100" : "bg-amber-100",
            )}
          />
          <div className="relative">
            <span
              className={cn(
                "mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border shadow-sm",
                rejected
                  ? "border-red-100 bg-red-50 text-red-500"
                  : "border-amber-100 bg-amber-50 text-amber-600",
              )}
            >
              {rejected ? (
                <ShieldX className="h-6 w-6" strokeWidth={1.7} />
              ) : (
                <Clock3 className="h-6 w-6" strokeWidth={1.7} />
              )}
            </span>

            <div className="mt-4 flex items-center justify-center gap-2">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  rejected ? "bg-red-400" : "bg-amber-400",
                )}
              />
              <p
                className={cn(
                  "text-[9px] font-semibold uppercase tracking-[0.24em]",
                  rejected ? "text-red-400" : "text-amber-500",
                )}
              >
                {rejected ? "Review Declined" : "Pending Review"}
              </p>
            </div>

            <h1 className="mt-2.5 text-[23px] font-semibold tracking-[-0.025em] text-ink-950 sm:text-[26px]">
              {rejected ? "账号未通过审核" : "账号待审核，请联系管理员"}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-[12px] leading-6 text-ink-500">
              {rejected
                ? "你的账号登记暂未通过审核。请联系网站管理员了解具体原因，或稍后再次查看状态。"
                : "你的账号申请已提交。为了保护社区角色扮演秩序，账号需要管理员审核后才能发布动态、点赞和评论。"}
            </p>
          </div>
        </div>

        <div className="px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex items-center gap-3 rounded-2xl border border-black/[0.055] bg-paper/55 p-3.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="truncate text-[15px] font-semibold text-ink-950">
                  {nickname}
                </span>
                {role === "pr" ? <RoleBadge /> : null}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-ink-300">
                <Mail className="h-3 w-3" />
                <span className="truncate">{auth.user.email}</span>
              </div>
              {profile?.created_at ? (
                <p className="mt-1 text-[10px] text-ink-300">
                  登记于 {formatJoinDate(profile.created_at)}
                </p>
              ) : null}
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium",
                rejected
                  ? "border-red-100 bg-red-50 text-red-500"
                  : "border-amber-100 bg-amber-50 text-amber-700",
              )}
            >
              {rejected ? "未通过" : "审核中"}
            </span>
          </div>

          {!rejected ? (
            <div className="mt-5">
              <p className="text-[11px] font-semibold text-ink-700">审核流程</p>
              <ol className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {[
                  {
                    icon: Fingerprint,
                    title: "资料已提交",
                    text: "昵称与邮箱已登记",
                  },
                  {
                    icon: ShieldCheck,
                    title: "管理员审核",
                    text: "不定时审核，找爬修女可加速审核过程",
                  },
                  {
                    icon: Sparkles,
                    title: "审核通过",
                    text: "欢迎来到迪西推，请遵守社区规则",
                  },
                ].map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <li
                      key={step.title}
                      className="rounded-xl border border-black/[0.055] bg-white px-3 py-3"
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5 text-ink-300" />
                        <span className="text-[10px] font-medium text-ink-700">
                          0{index + 1} · {step.title}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] leading-4 text-ink-300">
                        {step.text}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : null}

          <div className="mt-5 rounded-xl border border-dashed border-black/[0.09] bg-white px-3.5 py-3">
            <p className="text-[11px] leading-5 text-ink-500">
              等待管理员审核后，刷新本页即可进入迪西推。
            </p>
          </div>

          <div className="mt-5 flex flex-col items-center gap-3">
            <RefreshStatusButton />
            <p className="text-[10px] text-ink-300">
              审核通过后刷新本页，会自动进入迪西推首页。
            </p>
          </div>
        </div>
      </div>

      <p className="mx-auto mt-4 max-w-md text-center text-[10px] leading-5 text-ink-300">
        待审核期间不显示发帖按钮，也不能访问动态流。如需退出当前账号，请使用顶部导航栏的退出按钮。
      </p>
    </div>
  );
}
