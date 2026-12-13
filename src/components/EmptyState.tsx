import { MessageSquareDashed } from "lucide-react";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="rounded-[22px] border border-dashed border-black/[0.11] bg-white/55 px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-black/[0.06] bg-white text-ink-300 shadow-sm">
        <MessageSquareDashed className="h-5 w-5" strokeWidth={1.7} />
      </span>
      <p className="mt-4 text-[14px] font-medium text-ink-700">{title}</p>
      {description ? (
        <p className="mx-auto mt-1.5 max-w-xs text-[12px] leading-5 text-ink-500">
          {description}
        </p>
      ) : null}
    </div>
  );
}
