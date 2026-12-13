import { ArrowUpRight, LogIn } from "lucide-react";
import Link from "next/link";

export function GuestPrompt({ nextPath }: { nextPath: string }) {
  return (
    <Link
      href={`/auth?next=${encodeURIComponent(nextPath)}`}
      className="group mt-4 flex items-center gap-3 rounded-2xl border border-midnight-100 bg-midnight px-4 py-3.5 text-white shadow-card transition-colors hover:bg-midnight-700"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07]">
        <LogIn className="h-4 w-4 text-signal" strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-medium leading-tight">
          你正在以访客身份浏览
        </span>
        <span className="mt-1 block text-[10px] leading-tight text-white/50">
          登录并审核通过后，可以发布、点赞与评论。
        </span>
      </span>
      <span className="flex items-center gap-1 text-[11px] font-medium text-signal">
        登录
        <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
