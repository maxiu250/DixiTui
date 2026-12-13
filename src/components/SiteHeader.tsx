import Link from "next/link";
import { getAuthState } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";
import { RoleBadge } from "@/components/RoleBadge";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const auth = await getAuthState();
  const nickname = auth.profile?.nickname ?? auth.user?.email?.split("@")[0];

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.055] bg-white/[0.86] backdrop-blur-xl">
      <div className="mx-auto flex h-[60px] w-full max-w-feed items-center justify-between gap-2 px-4 sm:h-16 sm:gap-3 sm:px-5">
        <Link
          href="/feed"
          className="group flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-midnight/30"
          aria-label="返回首页"
        >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-midnight">
              <img
                src="/site-icon.svg"
                alt=""
               aria-hidden="true"
                className="h-full w-full object-cover"
              />
            </div>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold leading-tight tracking-[0.005em] text-ink-950 min-[390px]:hidden">
              迪西推
            </span>
            <span className="hidden truncate text-[13px] font-semibold leading-tight tracking-[0.005em] text-ink-950 min-[390px]:block sm:text-[15px]">
              迪西推
            </span>
            <span className="mt-0.5 hidden text-[8px] font-semibold uppercase leading-none tracking-[0.24em] text-ink-300 sm:block">
              Dixi Tui
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {auth.user ? (
            <>
              <div className="flex max-w-[84px] items-center rounded-full border border-black/[0.06] bg-paper/80 py-1 pl-2.5 pr-2.5 min-[360px]:max-w-[150px] sm:max-w-[220px] sm:pr-3">
                <span className="min-w-0">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-[12px] font-medium leading-tight text-ink-900">
                      {nickname}
                    </span>
                    {auth.profile?.role === "pr" ? (
                      <RoleBadge className="hidden scale-90 sm:inline-flex" />
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 flex items-center gap-1 text-[9px] leading-none",
                      auth.isApproved ? "text-emerald-600" : "text-amber-600",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1 w-1 rounded-full",
                        auth.isApproved ? "bg-emerald-500" : "bg-amber-500",
                      )}
                    />
                    {auth.isApproved ? "已认证" : "待审核"}
                  </span>
                </span>
              </div>
              <LogoutButton />
            </>
          ) : (
            <Link
              href="/auth"
              className="inline-flex h-9 items-center rounded-full bg-midnight px-4 text-[12px] font-medium text-white shadow-sm transition-colors hover:bg-midnight-700"
            >
              登录 / 注册
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
