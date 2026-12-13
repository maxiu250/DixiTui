import Link from "next/link";
import type { BoardSummary } from "@/lib/types";

export function BoardBadge({
  board,
  interactive = true,
}: {
  board: BoardSummary;
  interactive?: boolean;
}) {
  const className =
    "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium leading-none transition-opacity hover:opacity-75";
  const style = {
    color: board.color,
    backgroundColor: `${board.color}12`,
    borderColor: `${board.color}2A`,
  };

  if (!interactive) {
    return (
      <span className={className} style={style}>
        <span
          aria-hidden="true"
          className="h-1 w-1 rounded-full"
          style={{ backgroundColor: board.color }}
        />
        {board.name}
      </span>
    );
  }

  return (
    <Link
      href={`/board/${board.slug}`}
      className={className}
      style={style}
      aria-label={`进入${board.name}板块`}
    >
      <span
        aria-hidden="true"
        className="h-1 w-1 rounded-full"
        style={{ backgroundColor: board.color }}
      />
      {board.name}
    </Link>
  );
}
