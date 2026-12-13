import { DatabaseZap } from "lucide-react";

export function ConfigNotice() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-amber-950">
      <div className="flex items-start gap-3">
        <DatabaseZap className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <p className="text-[13px] font-semibold">尚未连接 Sb</p>
          <p className="mt-1 text-[12px] leading-5 text-amber-800">
            请复制 <code className="rounded bg-white/70 px-1 py-0.5">.env.local.example</code>{" "}
            为 <code className="rounded bg-white/70 px-1 py-0.5">.env.local</code>，填写项目
            URL 与 anon key，并在 SQL Editor 中执行{" "}
            <code className="rounded bg-white/70 px-1 py-0.5">s...b.../schema.sql</code>。
          </p>
        </div>
      </div>
    </div>
  );
}
