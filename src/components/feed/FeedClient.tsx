"use client";

import { ChevronDown, Loader2, PenLine } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { Toast } from "@/components/Toast";
import { CommentsSheet } from "@/components/feed/CommentsSheet";
import { ComposeModal } from "@/components/feed/ComposeModal";
import { DeletePostDialog } from "@/components/feed/DeletePostDialog";
import { PostCard } from "@/components/feed/PostCard";
import {
  FEED_PAGE_SIZE,
  fetchPostsPage,
} from "@/lib/feed-data";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Board, FeedPost, ProfileRole } from "@/lib/types";
import { cn, loginPath } from "@/lib/utils";

interface FeedClientProps {
  boards: Board[];
  initialPosts: FeedPost[];
  initialError?: string | null;
  activeBoard: Board | null;
  currentUserId: string | null;
  currentNickname: string | null;
  currentRole: ProfileRole;
  viewerPath: string;
}

export function FeedClient({
  boards,
  initialPosts,
  initialError = null,
  activeBoard,
  currentUserId,
  currentNickname,
  currentRole,
  viewerPath,
}: FeedClientProps) {
  const router = useRouter();
  const [posts, setPosts] = useState(initialPosts);
  const [hasMore, setHasMore] = useState(
    initialPosts.length === FEED_PAGE_SIZE,
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [likePending, setLikePending] = useState<Set<string>>(new Set());
  const [composeOpen, setComposeOpen] = useState(false);
  const [commentsPost, setCommentsPost] = useState<FeedPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FeedPost | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setPosts(initialPosts);
    setHasMore(initialPosts.length === FEED_PAGE_SIZE);
  }, [initialPosts]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function requireLogin() {
    window.location.assign(loginPath(viewerPath));
  }

  function openComposer() {
    if (!currentUserId) {
      requireLogin();
      return;
    }
    setComposeOpen(true);
  }

  function openComments(post: FeedPost) {
    if (!currentUserId) {
      requireLogin();
      return;
    }
    setCommentsPost(post);
  }

  function requestDelete(post: FeedPost) {
    setDeleteError(null);
    setDeleteTarget(post);
  }

  function closeDeleteDialog() {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError(null);
  }

  async function confirmDelete() {
    if (!deleteTarget || !currentUserId || deleting) return;

    setDeleting(true);
    setDeleteError(null);

    try {
      const supabase = getBrowserSupabaseClient();
      const { data, error } = await supabase
        .from("posts")
        .delete()
        .eq("id", deleteTarget.id)
        .eq("author_id", currentUserId)
        .select("id");

      if (error) {
        if (error.message.includes("账号待审核")) {
          setDeleteError("账号待审核，暂时不能删除动态。");
        } else if (
          error.message.includes("row-level security") ||
          error.message.includes("permission")
        ) {
          setDeleteError("你没有权限删除这条动态。");
        } else {
          setDeleteError("删除失败，请稍后重试。");
        }
        return;
      }

      if (!data || data.length === 0) {
        setDeleteError("删除失败：动态不存在或你没有权限。");
        return;
      }

      setPosts((current) =>
        current.filter((post) => post.id !== deleteTarget.id),
      );
      setCommentsPost((current) =>
        current?.id === deleteTarget.id ? null : current,
      );
      setDeleteTarget(null);
      setToast("已删除");
      router.refresh();
    } catch {
      setDeleteError("网络连接失败，请稍后重试。");
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggleLike(postId: string) {
    if (!currentUserId) {
      requireLogin();
      return;
    }
    if (likePending.has(postId)) return;

    const target = posts.find((post) => post.id === postId);
    if (!target) return;

    const nextLiked = !target.likedByMe;
    setLikePending((current) => new Set(current).add(postId));
    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? {
              ...post,
              likedByMe: nextLiked,
              likeCount: Math.max(0, post.likeCount + (nextLiked ? 1 : -1)),
            }
          : post,
      ),
    );

    try {
      const supabase = getBrowserSupabaseClient();
      const result = nextLiked
        ? await supabase.from("post_likes").insert({ post_id: postId })
        : await supabase
            .from("post_likes")
            .delete()
            .eq("post_id", postId)
            .eq("user_id", currentUserId);

      if (result.error) {
        setPosts((current) =>
          current.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  likedByMe: !nextLiked,
                  likeCount: Math.max(
                    0,
                    post.likeCount + (nextLiked ? -1 : 1),
                  ),
                }
              : post,
          ),
        );
        setToast(
          result.error.message.includes("账号待审核")
            ? "账号待审核，暂时不能点赞"
            : "操作失败，请稍后重试",
        );
      }
    } catch {
      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? {
                ...post,
                likedByMe: !nextLiked,
                likeCount: Math.max(0, post.likeCount + (nextLiked ? -1 : 1)),
              }
            : post,
        ),
      );
      setToast("网络连接失败，请稍后重试");
    } finally {
      setLikePending((current) => {
        const next = new Set(current);
        next.delete(postId);
        return next;
      });
    }
  }

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    try {
      const supabase = getBrowserSupabaseClient();
      const { posts: nextPosts, error } = await fetchPostsPage(supabase, {
        boardId: activeBoard?.id,
        limit: FEED_PAGE_SIZE,
        offset: posts.length,
        currentUserId,
      });

      if (error) {
        setToast("加载更多失败，请稍后重试");
        return;
      }

      if (nextPosts.length === 0) {
        setHasMore(false);
        setToast("已经到底了");
        return;
      }

      setPosts((current) => {
        const existing = new Set(current.map((post) => post.id));
        return [
          ...current,
          ...nextPosts.filter((post) => !existing.has(post.id)),
        ];
      });
      setHasMore(nextPosts.length === FEED_PAGE_SIZE);
    } catch {
      setToast("网络连接失败，请稍后重试");
    } finally {
      setLoadingMore(false);
    }
  }

  function handleCommentCountChange(postId: string, count: number) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId ? { ...post, commentCount: count } : post,
      ),
    );
    setCommentsPost((current) =>
      current && current.id === postId
        ? { ...current, commentCount: count }
        : current,
    );
  }

  function handlePublished() {
    setComposeOpen(false);
    setToast("已发布");
    router.refresh();
  }

  return (
    <>
      <div className="pb-24">
        {initialError ? (
          <div className="mb-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-[12px] leading-5 text-red-600">
            动态加载失败：{initialError}
          </div>
        ) : null}

        {posts.length === 0 && !initialError ? (
          <EmptyState
            title={
              activeBoard
                ? "这个板块还没有动态，来发第一条吧"
                : "还没有动态，来发第一条吧"
            }
            description={
              activeBoard
                ? `成为${activeBoard.name}第一位记录此刻的人吧。`
                : "选择一个板块，写下你的碎碎念。"
            }
          />
        ) : (
          <div className="space-y-3" aria-live="polite">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isOwn={Boolean(
                  currentUserId && currentUserId === post.author_id,
                )}
                likePending={likePending.has(post.id)}
                onToggleLike={handleToggleLike}
                onOpenComments={openComments}
                onRequestDelete={requestDelete}
              />
            ))}
          </div>
        )}

        {posts.length > 0 ? (
          <div className="mt-5 flex justify-center">
            {hasMore ? (
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-5 text-[12px] font-medium text-ink-500 shadow-sm transition-colors hover:border-black/[0.14] hover:text-ink-950 disabled:cursor-wait disabled:opacity-70"
              >
                {loadingMore ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
                {loadingMore ? "加载中…" : "加载更多"}
              </button>
            ) : (
              <span className="inline-flex h-9 items-center gap-2 px-4 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-300">
                <span className="h-px w-6 bg-black/[0.07]" />
                没有更多动态了
                <span className="h-px w-6 bg-black/[0.07]" />
              </span>
            )}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={openComposer}
        aria-label={currentUserId ? "发布动态" : "登录后发布动态"}
        className={cn(
          "fab-anchor group fixed z-30 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-float transition-all",
          "bg-midnight hover:-translate-y-0.5 hover:bg-midnight-700 active:translate-y-0 active:scale-95",
        )}
      >
        <span className="absolute inset-0 rounded-full border border-white/10" />
        <span className="absolute inset-[5px] rounded-full border border-white/[0.07]" />
        <PenLine className="h-[21px] w-[21px]" strokeWidth={2.1} />
        <span className="pointer-events-none absolute right-[calc(100%+10px)] hidden whitespace-nowrap rounded-lg bg-ink-950/90 px-2.5 py-1.5 text-[10px] font-medium text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100 lg:block">
          {currentUserId ? "发布动态" : "登录后发布"}
        </span>
      </button>

      {composeOpen && currentUserId && currentNickname ? (
        <ComposeModal
          boards={boards}
          initialBoardId={activeBoard?.id ?? null}
          nickname={currentNickname}
          role={currentRole}
          onClose={() => setComposeOpen(false)}
          onPublished={handlePublished}
        />
      ) : null}

      {commentsPost && currentUserId && currentNickname ? (
        <CommentsSheet
          post={commentsPost}
          nickname={currentNickname}
          onClose={() => setCommentsPost(null)}
          onCommentCountChange={handleCommentCountChange}
        />
      ) : null}

      {deleteTarget ? (
        <DeletePostDialog
          post={deleteTarget}
          deleting={deleting}
          error={deleteError}
          onClose={closeDeleteDialog}
          onConfirm={confirmDelete}
        />
      ) : null}

      <Toast message={toast} />
    </>
  );
}
