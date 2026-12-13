"use client";

import { Loader2, MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TimeAgo } from "@/components/TimeAgo";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import type { CommentItem, FeedPost } from "@/lib/types";
import { charLength, cn, truncateChars } from "@/lib/utils";

interface CommentsSheetProps {
  post: FeedPost;
  nickname: string;
  onClose: () => void;
  onCommentCountChange: (postId: string, count: number) => void;
}

const MAX_COMMENT = 240;

export function CommentsSheet({
  post,
  nickname,
  onClose,
  onCommentCountChange,
}: CommentsSheetProps) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listBottomRef = useRef<HTMLDivElement>(null);

  const contentLength = charLength(content);
  const disabled = submitting || loading || content.trim().length === 0;

  async function loadComments(showLoading = true) {
    if (showLoading) setLoading(true);
    setLoadError(null);

    try {
      const supabase = getBrowserSupabaseClient();
      const { data, error } = await supabase
        .from("comments")
        .select("id, post_id, author_id, nickname, content, created_at")
        .eq("post_id", post.id)
        .order("created_at", { ascending: true })
        .limit(100);

      if (error) {
        setLoadError("评论加载失败，请稍后重试。");
        return;
      }

      const nextComments = (data ?? []) as CommentItem[];
      setComments(nextComments);
      onCommentCountChange(post.id, nextComments.length);
    } catch {
      setLoadError("网络连接失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadComments();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 180);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const supabase = getBrowserSupabaseClient();
      const { data, error } = await supabase
        .from("comments")
        .insert({
          post_id: post.id,
          content: content.trim(),
        })
        .select("id, post_id, author_id, nickname, content, created_at")
        .single();

      if (error) {
        if (error.message.includes("账号待审核")) {
          setSubmitError("账号待审核，暂时不能评论。");
        } else if (
          error.message.includes("row-level security") ||
          error.message.includes("permission")
        ) {
          setSubmitError("没有评论权限，请确认账号已通过审核。");
        } else {
          setSubmitError("评论发送失败，请稍后重试。");
        }
        return;
      }

      const created = data as CommentItem;
      const nextCount = comments.length + 1;
      setComments((current) => [...current, created]);
      onCommentCountChange(post.id, nextCount);
      setContent("");
      window.setTimeout(() => {
        listBottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      }, 30);
    } catch {
      setSubmitError("网络连接失败，请稍后重试。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
    >
      <button
        type="button"
        aria-label="关闭评论"
        onClick={onClose}
        className="sheet-mask absolute inset-0 h-full w-full animate-fade-in cursor-default"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="comments-title"
        className="relative flex max-h-[82dvh] w-full max-w-[640px] animate-sheet-in flex-col overflow-hidden rounded-t-[26px] border border-black/[0.06] bg-[#f8f9fa] shadow-sheet sm:max-h-[min(78dvh,720px)] sm:rounded-[26px]"
      >
        <div className="flex items-center justify-between border-b border-black/[0.055] bg-[#f8f9fa]/95 px-4 py-3.5 backdrop-blur-md sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-midnight text-white">
              <MessageCircle className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2
                id="comments-title"
                className="text-[15px] font-semibold leading-tight text-ink-950"
              >
                评论
              </h2>
              <p className="mt-0.5 text-[10px] text-ink-300">
                {comments.length} 条讨论 · 保持文明发言
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.06] bg-white text-ink-500 transition-colors hover:text-ink-950"
            aria-label="关闭"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-[180px] flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="mb-4 rounded-xl border border-black/[0.05] bg-white px-3 py-2.5">
            <p className="line-clamp-2 text-[11px] leading-5 text-ink-500">
              <span className="font-medium text-ink-700">{post.nickname}：</span>
              {post.content}
            </p>
          </div>

          {loading ? (
            <div className="space-y-4 py-2">
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <div className="skeleton h-8 w-8 rounded-[10px]" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-2.5 w-20 rounded" />
                    <div className="skeleton h-3 w-3/4 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="py-10 text-center">
              <p className="text-[12px] text-red-500">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadComments()}
                className="mt-3 h-9 rounded-full border border-black/[0.08] bg-white px-4 text-[12px] text-ink-700"
              >
                重新加载
              </button>
            </div>
          ) : comments.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-black/[0.06] bg-white text-ink-300">
                <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <p className="mt-3 text-[12px] font-medium text-ink-700">
                还没有评论
              </p>
              <p className="mt-1 text-[11px] text-ink-300">
                说说你对这条动态的看法吧。
              </p>
            </div>
          ) : (
            <ul className="space-y-4 pb-2">
              {comments.map((comment) => (
                <li key={comment.id} className="min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[12px] font-medium text-ink-900">
                      {comment.nickname}
                    </span>
                    <TimeAgo
                      date={comment.created_at}
                      className="shrink-0 text-[10px] text-ink-300"
                    />
                  </div>
                  <p className="post-body mt-1 whitespace-pre-wrap text-[13px] leading-6 text-ink-700">
                    {comment.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div ref={listBottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-black/[0.055] bg-white px-4 pb-[calc(0.85rem+env(safe-area-inset-bottom))] pt-3 sm:px-5 sm:pb-4"
        >
          {submitError ? (
            <p role="alert" className="mb-2 text-[11px] text-red-500">
              {submitError}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                ref={inputRef}
                type="text"
                value={content}
                onChange={(event) =>
                  setContent(truncateChars(event.target.value, MAX_COMMENT))
                }
                placeholder={`以${nickname}的身份说点什么…`}
                aria-label="评论内容"
                className="h-10 w-full rounded-full border border-black/[0.07] bg-paper/55 pl-4 pr-12 text-[13px] text-ink-950 placeholder:text-ink-300 focus:border-midnight/20 focus:bg-white"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[9px] tabular-nums text-ink-300">
                {contentLength}/240
              </span>
            </div>
            <button
              type="submit"
              disabled={disabled}
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors",
                disabled
                  ? "bg-ink-300"
                  : "bg-midnight hover:bg-midnight-700",
              )}
              aria-label="发送评论"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" strokeWidth={1.9} />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
