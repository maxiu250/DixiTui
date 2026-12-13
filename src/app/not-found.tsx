import { Compass } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-feed flex-col items-center px-4 py-20 text-center sm:px-5">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-black/[0.06] bg-white text-ink-300 shadow-sm">
        <Compass className="h-6 w-6" strokeWidth={1.7} />
      </span>
      <h1 className="mt-5 text-lg font-semibold text-ink-950">频道不存在</h1>
      <p className="mt-2 max-w-sm text-[13px] leading-6 text-ink-500">
        这个板块可能已经关闭，或者 URL 写错了。回到首页看看网友们正在聊什么。
      </p>
      <Link
        href="/feed"
        className="mt-6 inline-flex h-10 items-center rounded-full bg-midnight px-5 text-[13px] font-medium text-white transition-colors hover:bg-midnight-700"
      >
        返回首页
      </Link>
    </div>
  );
}
