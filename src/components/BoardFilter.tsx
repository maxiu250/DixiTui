import Link from "next/link";
import type { Board } from "@/lib/types";
import { cn } from "@/lib/utils";

interface BoardFilterProps {
  boards: Board[];
  activeSlug?: string | null;
}

export function BoardFilter({ boards, activeSlug = null }: BoardFilterProps) {
  return (
    <nav
      aria-label="板块筛选"
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 pt-1 sm:-mx-5 sm:px-5"
    >
      <Link
        href="/feed"
        aria-current={activeSlug ? undefined : "page"}
        className={cn(
          "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-all",
          activeSlug
            ? "border-black/[0.07] bg-white text-ink-700 hover:border-black/[0.14] hover:bg-white"
            : "border-midnight bg-midnight text-white shadow-sm",
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            activeSlug ? "bg-ink-300" : "bg-signal",
          )}
        />
        全部
      </Link>

      {boards.map((board) => {
        const active = activeSlug === board.slug;

        return (
          <Link
            key={board.id}
            href={`/board/${board.slug}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-all",
              active
                ? "border-transparent text-white shadow-sm"
                : "border-black/[0.07] bg-white text-ink-700 hover:border-black/[0.14]",
            )}
            style={
              active
                ? { backgroundColor: board.color }
                : undefined
            }
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: active ? "rgba(255,255,255,.88)" : board.color }}
            />
            {board.name}
          </Link>
        );
      })}
    </nav>
  );
}
