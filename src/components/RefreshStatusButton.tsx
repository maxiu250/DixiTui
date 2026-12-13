"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function RefreshStatusButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
      disabled={isPending}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-midnight px-6 text-[13px] font-medium text-white shadow-sm transition-colors hover:bg-midnight-700 disabled:cursor-wait disabled:opacity-70"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <RefreshCw className="h-4 w-4" strokeWidth={1.9} />
      )}
      {isPending ? "检查中…" : "刷新审核状态"}
    </button>
  );
}
