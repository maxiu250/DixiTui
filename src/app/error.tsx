"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-feed flex-col items-center px-4 py-20 text-center sm:px-5">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-500">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h1 className="mt-5 text-lg font-semibold text-ink-950">频道暂时中断</h1>
      <p className="mt-2 max-w-sm text-[13px] leading-6 text-ink-500">
        页面加载时出现了问题，完蛋了，多元宇宙危机难道要来了吗？
      </p>
      <div className="mt-6 flex items-center gap-2.5">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-midnight px-5 text-[13px] font-medium text-white transition-colors hover:bg-midnight-700"
        >
          <RotateCcw className="h-4 w-4" />
          重新加载
        </button>
        <Link
          href="/feed"
          className="inline-flex h-10 items-center rounded-full border border-black/[0.08] bg-white px-5 text-[13px] font-medium text-ink-700"
        >
          返回动态
        </Link>
      </div>
    </div>
  );
}
