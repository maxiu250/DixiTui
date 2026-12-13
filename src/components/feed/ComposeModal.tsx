"use client";

import {
  Check,
  ImagePlus,
  Loader2,
  MapPin,
  PenLine,
  Send,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { RoleBadge } from "@/components/RoleBadge";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Board, ProfileRole } from "@/lib/types";
import { charLength, cn, isHttpUrl, truncateChars } from "@/lib/utils";

interface ComposeModalProps {
  boards: Board[];
  initialBoardId: string | null;
  nickname: string;
  role: ProfileRole;
  onClose: () => void;
  onPublished: () => void;
}

const MAX_CONTENT = 500;

function friendlyPublishError(message: string) {
  if (message.includes("账号待审核")) {
    return "账号仍待审核，暂时不能发布。请联系管理员。";
  }
  if (message.includes("请选择板块")) {
    return "请选择一个板块后再发布。";
  }
  if (message.includes("row-level security") || message.includes("permission")) {
    return "没有发布权限。请确认账号已通过审核。";
  }
  if (message.includes("posts_content_length")) {
    return "正文需要在 1 到 500 字之间。";
  }
  if (message.includes("posts_image_url_http")) {
    return "图片地址必须是有效的 http(s) 链接。";
  }
  return "发布失败，请稍后重试。";
}

export function ComposeModal({
  boards,
  initialBoardId,
  nickname,
  role,
  onClose,
  onPublished,
}: ComposeModalProps) {
  const [boardId, setBoardId] = useState<string | null>(initialBoardId);
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const selectedBoard = boards.find((board) => board.id === boardId) ?? null;
  const contentLength = charLength(content);
  const trimmedImage = imageUrl.trim();
  const imageInvalid = trimmedImage.length > 0 && !isHttpUrl(trimmedImage);
  const bodyInvalid = content.trim().length === 0 || contentLength > MAX_CONTENT;
  const disabled = !boardId || bodyInvalid || imageInvalid || submitting;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 80);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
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
  }, [onClose, submitting]);

  function handleContentChange(value: string) {
    setContent(truncateChars(value, MAX_CONTENT));
    setError(null);
  }

  async function handleSubmit() {
    if (disabled) return;
    setSubmitting(true);
    setError(null);

    try {
      const supabase = getBrowserSupabaseClient();
      const { error: insertError } = await supabase.from("posts").insert({
        board_id: boardId,
        content: content.trim(),
        image_url: trimmedImage.length > 0 ? trimmedImage : null,
      });

      if (insertError) {
        setError(friendlyPublishError(insertError.message));
        return;
      }

      onPublished();
    } catch {
      setError("网络连接失败，请稍后重试。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      role="presentation"
    >
      <button
        type="button"
        aria-label="关闭发帖窗口"
        onClick={() => {
          if (!submitting) onClose();
        }}
        className="sheet-mask absolute inset-0 h-full w-full animate-fade-in cursor-default"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compose-title"
        className="relative max-h-[calc(100dvh-0.75rem)] w-full max-w-[640px] animate-sheet-in overflow-y-auto rounded-t-[26px] border border-black/[0.06] bg-[#f8f9fa] shadow-sheet sm:max-h-[min(88dvh,820px)] sm:rounded-[26px]"
      >
        <div className="sticky top-0 z-10 border-b border-black/[0.055] bg-[#f8f9fa]/95 px-4 py-3.5 backdrop-blur-md sm:px-5">
          <div className="mx-auto flex max-w-[560px] items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-midnight text-white">
                <PenLine className="h-4 w-4" strokeWidth={2.1} />
              </span>
              <div>
                <h2
                  id="compose-title"
                  className="text-[15px] font-semibold leading-tight text-ink-950"
                >
                  发布市民动态
                </h2>
                <p className="mt-0.5 text-[10px] tracking-wide text-ink-300">
                  CIVILIAN UPDATE
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.06] bg-white text-ink-500 transition-colors hover:text-ink-950 disabled:opacity-50"
              aria-label="关闭"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-[560px] px-4 py-4 sm:px-5 sm:py-5">
          <div className="rounded-2xl border border-black/[0.05] bg-white px-3.5 py-3">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[13px] font-medium text-ink-900">
                {nickname}
              </span>
              {role === "pr" ? <RoleBadge /> : null}
            </div>
            <p className="mt-0.5 text-[10px] text-ink-300">
              以当前市民身份发布，不支持匿名或角色扮演署名
            </p>
          </div>

          <section className="mt-4" aria-labelledby="board-picker-title">
            <div className="flex items-center justify-between">
              <h3
                id="board-picker-title"
                className="text-[12px] font-semibold text-ink-700"
              >
                选择板块
                <span className="ml-1 text-red-500">*</span>
              </h3>
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[11px]",
                  selectedBoard ? "text-ink-500" : "font-medium text-amber-600",
                )}
              >
                {selectedBoard ? (
                  <>
                    <MapPin className="h-3 w-3" />
                    发布到：{selectedBoard.name}
                  </>
                ) : (
                  "请选择板块"
                )}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {boards.map((board) => {
                const active = boardId === board.id;
                return (
                  <button
                    key={board.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setBoardId(board.id);
                      setError(null);
                    }}
                    className={cn(
                      "relative flex h-10 items-center gap-2 rounded-xl border bg-white px-3 text-left text-[12px] font-medium transition-all",
                      active
                        ? "border-transparent text-ink-950 shadow-sm ring-1 ring-inset"
                        : "border-black/[0.07] text-ink-700 hover:border-black/[0.14]",
                    )}
                    style={
                      active
                        ? {
                            backgroundColor: `${board.color}12`,
                            boxShadow: `inset 0 0 0 1px ${board.color}66`,
                          }
                        : undefined
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: board.color }}
                    />
                    <span className="truncate">{board.name}</span>
                    {active ? (
                      <Check
                        className="ml-auto h-3.5 w-3.5 shrink-0"
                        style={{ color: board.color }}
                        strokeWidth={2.6}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mt-4" aria-labelledby="content-title">
            <div className="flex items-center justify-between">
              <label
                id="content-title"
                htmlFor="post-content"
                className="text-[12px] font-semibold text-ink-700"
              >
                动态正文
                <span className="ml-1 text-red-500">*</span>
              </label>
              <span
                className={cn(
                  "text-[11px] tabular-nums",
                  contentLength >= MAX_CONTENT
                    ? "font-medium text-amber-600"
                    : "text-ink-300",
                )}
              >
                {contentLength}/{MAX_CONTENT}
              </span>
            </div>
            <textarea
              ref={textareaRef}
              id="post-content"
              value={content}
              onChange={(event) => handleContentChange(event.target.value)}
              placeholder={
                selectedBoard
                  ? `今天在${selectedBoard.name}发生了什么？`
                  : "先选择一个板块，再记录此刻的城市见闻……"
              }
              rows={6}
              className="mt-2.5 w-full resize-none rounded-2xl border border-black/[0.07] bg-white px-3.5 py-3 text-[14px] leading-7 text-ink-950 shadow-[0_1px_0_rgba(255,255,255,.8)_inset] placeholder:text-ink-300 focus:border-midnight/25"
            />
          </section>

          <section className="mt-4">
            <label
              htmlFor="post-image"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-700"
            >
              <ImagePlus className="h-3.5 w-3.5 text-ink-300" />
              图片链接
              <span className="font-normal text-ink-300">（可选）</span>
            </label>
            <input
              id="post-image"
              type="url"
              inputMode="url"
              value={imageUrl}
              onChange={(event) => {
                setImageUrl(event.target.value);
                setError(null);
              }}
              placeholder="https://example.com/city.jpg"
              className={cn(
                "mt-2 h-11 w-full rounded-xl border bg-white px-3.5 text-[13px] text-ink-900 placeholder:text-ink-300 focus:border-midnight/25",
                imageInvalid
                  ? "border-red-300 bg-red-50/30"
                  : "border-black/[0.07]",
              )}
            />
            {imageInvalid ? (
              <p className="mt-1.5 text-[11px] text-red-500">
                请输入以 http:// 或 https:// 开头的图片地址。
              </p>
            ) : null}

            {!imageInvalid && trimmedImage.length > 0 ? (
              <div className="mt-2.5 overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={trimmedImage}
                  alt="图片链接预览"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="max-h-52 w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
            ) : null}
          </section>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-[12px] leading-5 text-red-600"
            >
              {error}
            </p>
          ) : null}

          {!selectedBoard ? (
            <p className="mt-4 text-center text-[11px] text-amber-600">
              请先选择板块，发布按钮暂不可用。
            </p>
          ) : null}

          <div className="mt-5 flex items-center gap-2.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-11 shrink-0 rounded-full border border-black/[0.08] bg-white px-5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-950 disabled:opacity-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={disabled}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-midnight px-5 text-[13px] font-medium text-white shadow-sm transition-all hover:bg-midnight-700 disabled:cursor-not-allowed disabled:bg-ink-300 disabled:shadow-none"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" strokeWidth={1.9} />
              )}
              {submitting ? "发布中…" : "发布"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
