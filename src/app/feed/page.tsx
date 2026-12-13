import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BoardFilter } from "@/components/BoardFilter";
import { ConfigNotice } from "@/components/ConfigNotice";
import { EmptyState } from "@/components/EmptyState";
import { GuestPrompt } from "@/components/GuestPrompt";
import { FeedClient } from "@/components/feed/FeedClient";
import { getAuthState } from "@/lib/auth";
import { fetchBoards, fetchPostsPage, FEED_PAGE_SIZE } from "@/lib/feed-data";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "广场",
  description:
    "浏览哥谭、大都会、星城、中心城、海滨城、天堂岛与瞭望塔的最新推民动态。",
};

export default async function FeedPage() {
  const auth = await getAuthState();

  if (auth.configured && auth.user && !auth.isApproved) {
    redirect("/pending");
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto w-full max-w-feed px-4 pt-5 sm:px-5">
        <FeedHeading />
        <div className="mt-5">
          <ConfigNotice />
        </div>
        <div className="mt-5">
          <EmptyState
            title="频道尚未接通"
            description="配置 Supabase 环境变量并执行数据库脚本后，动态流会出现在这里。"
          />
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const [{ boards, error: boardsError }, postsResult] = await Promise.all([
    fetchBoards(supabase),
    fetchPostsPage(supabase, {
      limit: FEED_PAGE_SIZE,
      currentUserId: auth.user?.id ?? null,
    }),
  ]);

  const initialError = boardsError ?? postsResult.error;

  return (
    <div className="mx-auto w-full max-w-feed px-4 pt-5 sm:px-5">
      <FeedHeading boardCount={boards.length} />

      <div className="mt-4">
        <BoardFilter boards={boards} activeSlug={null} />
      </div>

      {!auth.user ? <GuestPrompt nextPath="/feed" /> : null}

      <div className="mt-4">
        <FeedClient
          boards={boards}
          initialPosts={postsResult.posts}
          initialError={initialError}
          activeBoard={null}
          currentUserId={auth.user?.id ?? null}
          currentNickname={auth.profile?.nickname ?? null}
          currentRole={auth.profile?.role ?? "citizen"}
          viewerPath="/feed"
        />
      </div>
    </div>
  );
}

function FeedHeading({ boardCount }: { boardCount?: number }) {
  return (
    <div className="flex items-end justify-between gap-4 pb-1">
      <div>
        <div className="flex items-center gap-2">
          <span className="h-px w-6 bg-signal" />
          <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-500">
            All Channels
          </p>
        </div>
        <h1 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-ink-950 sm:text-[26px]">
          话题广场
        </h1>
        <p className="mt-1.5 text-[12px] leading-5 text-ink-500">
          推推普通人的日常，了解世界的最新动态。
        </p>
      </div>
      <div className="mb-1 hidden shrink-0 items-center gap-2 rounded-full border border-black/[0.06] bg-white/65 px-3 py-1.5 text-[10px] text-ink-500 sm:flex">
        <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-emerald-500" />
        全部频道
        {typeof boardCount === "number" && boardCount > 0 ? (
          <span className="text-ink-300">· {boardCount} 个板块</span>
        ) : null}
      </div>
    </div>
  );
}
