"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { FeedPost } from "@/lib/types";

interface DeletePostDialogProps {
  post: FeedPost;
  deleting: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeletePostDialog({
  post,
  deleting,
  error,
  onClose,
  onConfirm,
}: DeletePostDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  const deletingRef = useRef(deleting);

  closeRef.current = onClose;
  deletingRef.current = deleting;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => cancelRef.current?.focus(), 80);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !deletingRef.current) {
        event.preventDefault();
        closeRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="关闭删除确认"
        onClick={() => {
          if (!deleting) onClose();
        }}
        className="sheet-mask absolute inset-0 h-full w-full animate-fade-in cursor-default"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-post-title"
        aria-describedby="delete-post-description"
        className="relative w-full max-w-[390px] animate-sheet-in rounded-[24px] border border-black/[0.06] bg-white p-5 shadow-sheet sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={deleting}
          aria-label="关闭"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.06] text-ink-300 transition-colors hover:text-ink-700 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-500">
          <Trash2 className="h-[19px] w-[19px]" strokeWidth={1.9} />
        </span>

        <h2
          id="delete-post-title"
          className="mt-4 text-[18px] font-semibold tracking-[-0.02em] text-ink-950"
        >
          删除这条动态？
        </h2>
        <p
          id="delete-post-description"
          className="mt-1.5 text-[12px] leading-5 text-ink-500"
        >
          删除后无法恢复。动态下的点赞和评论也会一并移除。
        </p>

        <div className="mt-4 rounded-xl border border-black/[0.055] bg-paper/60 px-3.5 py-3">
          <div className="flex items-center gap-1.5 text-[10px] text-ink-300">
            <span className="font-medium text-ink-500">{post.nickname}</span>
            <span aria-hidden="true">·</span>
            <span>{post.board.name}</span>
          </div>
          <p className="post-body mt-1.5 line-clamp-3 text-[12px] leading-5 text-ink-700">
            {post.content}
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[11px] leading-5 text-red-600"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="mt-5 flex items-center gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="h-11 flex-1 rounded-full border border-black/[0.08] bg-white text-[13px] font-medium text-ink-700 transition-colors hover:bg-paper disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-red-600 text-[13px] font-medium text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-wait disabled:opacity-70"
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" strokeWidth={1.9} />
            )}
            {deleting ? "删除中…" : "删除"}
          </button>
        </div>
      </div>
    </div>
  );
}
