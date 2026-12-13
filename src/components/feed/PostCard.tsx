"use client";

import {
  Heart,
  ImageOff,
  MessageCircle,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BoardBadge } from "@/components/BoardBadge";
import { RoleBadge } from "@/components/RoleBadge";
import { TimeAgo } from "@/components/TimeAgo";
import type { FeedPost } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PostCardProps {
  post: FeedPost;
  isOwn: boolean;
  likePending: boolean;
  onToggleLike: (postId: string) => void;
  onOpenComments: (post: FeedPost) => void;
  onRequestDelete: (post: FeedPost) => void;
}

export function PostCard({
  post,
  isOwn,
  likePending,
  onToggleLike,
  onOpenComments,
  onRequestDelete,
}: PostCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <article className="card-hover animate-fade-up rounded-[22px] border border-black/[0.055] bg-white shadow-card">
      <div className="px-4 pb-3.5 pt-4">
        <header className="flex items-start gap-3">
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="max-w-full truncate text-[14px] font-semibold tracking-[0.005em] text-ink-950">
                {post.nickname}
              </span>
              {post.authorRole === "pr" ? <RoleBadge /> : null}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <BoardBadge board={post.board} />
              <span className="text-[10px] text-ink-300" aria-hidden="true">
                ·
              </span>
              <TimeAgo
                date={post.created_at}
                className="text-[10px] text-ink-300"
              />
            </div>
          </div>

          {isOwn ? (
            <div ref={menuRef} className="relative -mr-1 -mt-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="动态菜单"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls={`post-menu-${post.id}`}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-ink-300 transition-colors hover:bg-paper hover:text-ink-700",
                  menuOpen && "bg-paper text-ink-700",
                )}
              >
                <MoreHorizontal className="h-[18px] w-[18px]" />
              </button>

              {menuOpen ? (
                <div
                  id={`post-menu-${post.id}`}
                  role="menu"
                  aria-label="动态操作"
                  className="absolute right-0 top-9 z-20 w-36 animate-fade-in rounded-xl border border-black/[0.07] bg-white p-1 shadow-[0_14px_36px_-14px_rgba(23,27,36,0.35)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onRequestDelete(post);
                    }}
                    className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-[12px] font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.9} />
                    删除动态
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </header>

        <div className="mt-3">
          <p className="post-body whitespace-pre-wrap text-[14px] leading-[1.8] text-ink-900 sm:text-[14.5px]">
            {post.content}
          </p>

          {post.image_url ? (
            <div className="mt-3 overflow-hidden rounded-2xl border border-black/[0.055] bg-paper">
              {imageFailed ? (
                <div className="flex h-32 flex-col items-center justify-center gap-1.5 text-ink-300">
                  <ImageOff className="h-4 w-4" strokeWidth={1.8} />
                  <span className="text-[11px]">图片加载失败</span>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={post.image_url}
                  alt={`${post.nickname} 发布的动态配图`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="max-h-[520px] w-full object-cover"
                />
              )}
            </div>
          ) : null}
        </div>
      </div>

      <footer className="flex items-center border-t border-black/[0.055] px-4">
        <button
          type="button"
          onClick={() => onToggleLike(post.id)}
          disabled={likePending}
          aria-pressed={post.likedByMe}
          aria-label={post.likedByMe ? "取消点赞" : "点赞"}
          className={cn(
            "group flex h-10 items-center gap-1.5 rounded-lg px-2 text-[12px] tabular-nums transition-colors disabled:opacity-60",
            post.likedByMe
              ? "text-rose-500"
              : "text-ink-500 hover:text-rose-500",
          )}
        >
          <Heart
            className={cn(
              "h-[17px] w-[17px] transition-transform group-active:scale-90",
              post.likedByMe && "fill-current",
            )}
            strokeWidth={post.likedByMe ? 2.2 : 1.9}
          />
          <span>{post.likeCount}</span>
          <span className="sr-only">个赞</span>
        </button>

        <span
          className="mx-0.5 h-3 w-px bg-black/[0.07]"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={() => onOpenComments(post)}
          aria-label="查看评论"
          className="group flex h-10 items-center gap-1.5 rounded-lg px-2 text-[12px] tabular-nums text-ink-500 transition-colors hover:text-midnight"
        >
          <MessageCircle
            className="h-[17px] w-[17px] transition-transform group-active:scale-90"
            strokeWidth={1.9}
          />
          <span>{post.commentCount}</span>
          <span className="sr-only">条评论</span>
        </button>

        <span className="ml-auto hidden text-[9px] font-medium uppercase tracking-[0.16em] text-ink-300 sm:block">
          DiXiDeKengHaoShen
        </span>
      </footer>
    </article>
  );
}
