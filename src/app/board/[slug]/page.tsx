import { ArrowLeft, Radio } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BoardFilter } from "@/components/BoardFilter";
import { ConfigNotice } from "@/components/ConfigNotice";
import { GuestPrompt } from "@/components/GuestPrompt";
import { FeedClient } from "@/components/feed/FeedClient";
import { getAuthState } from "@/lib/auth";
import { fetchBoards, fetchPostsPage, FEED_PAGE_SIZE } from "@/lib/feed-data";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Board } from "@/lib/types";

export const dynamic = "force-dynamic";

interface BoardPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BoardPageProps): Promise<Metadata> {
  const { slug } = await params;
  const knownNames: Record<string, string> = {
    gotham: "哥谭",
    metropolis: "大都会",
    "star-city": "星城",
    "central-city": "中心城",
    "coast-city": "海滨城",
    themyscira: "天堂岛",
    watchtower: "瞭望塔",
  };
  const name = knownNames[slug];

  return {
    title: name ? `${name}板块` : "板块",
    description: name
      ? `浏览${name}的最新市民动态与城市见闻。`
      : "浏览板块动态。",
  };
}

export default async function BoardPage({ params }: BoardPageProps) {
  const { slug } = await params;
  const auth = await getAuthState();

  if (auth.configured && auth.user && !auth.isApproved) {
    redirect("/pending");
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto w-full max-w-feed px-4 pt-5 sm:px-5">
        <BackToFeed />
        <h1 className="mt-4 text-[24px] font-semibold tracking-[-0.02em] text-ink-950">
          {slug}
        </h1>
        <div className="mt-5">
          <ConfigNotice />
        </div>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { boards, error: boardsError } = await fetchBoards(supabase);

  const board = boards.find((item) => item.slug === slug) ?? null;

  if (!board && !boardsError) {
    notFound();
  }

  if (!board) {
    return (
      <div className="mx-auto w-full max-w-feed px-4 pt-5 sm:px-5">
        <BackToFeed />
        <div className="mt-5">
          <ConfigNotice />
        </div>
        <p className="mt-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-[12px] leading-5 text-red-600">
          读取板块失败：{boardsError}
        </p>
      </div>
    );
  }

  const postsResult = await fetchPostsPage(supabase, {
    boardId: board.id,
    limit: FEED_PAGE_SIZE,
    currentUserId: auth.user?.id ?? null,
  });

  return (
    <div className="mx-auto w-full max-w-feed px-4 pt-5 sm:px-5">
      <BackToFeed />

      <BoardHero board={board} />

      <div className="mt-4">
        <BoardFilter boards={boards} activeSlug={board.slug} />
      </div>

      {!auth.user ? (
        <GuestPrompt nextPath={`/board/${board.slug}`} />
      ) : null}

      <div className="mt-4">
        <FeedClient
          boards={boards}
          initialPosts={postsResult.posts}
          initialError={postsResult.error}
          activeBoard={board}
          currentUserId={auth.user?.id ?? null}
          currentNickname={auth.profile?.nickname ?? null}
          currentRole={auth.profile?.role ?? "citizen"}
          viewerPath={`/board/${board.slug}`}
        />
      </div>
    </div>
  );
}

function BackToFeed() {
  return (
    <Link
      href="/feed"
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/[0.06] bg-white/65 px-3 text-[11px] font-medium text-ink-500 transition-colors hover:text-ink-950"
    >
      <ArrowLeft className="h-3 w-3" />
      广场
    </Link>
  );
}

function BoardHero({ board }: { board: Board }) {
  return (
    <section
      className="relative mt-3 overflow-hidden rounded-[24px] border p-5 sm:p-6"
      style={{
        borderColor: `${board.color}26`,
        background: `linear-gradient(135deg, ${board.color}1A 0%, #ffffff 62%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="absolute -right-12 -top-16 h-44 w-44 rounded-full opacity-[0.09]"
        style={{ backgroundColor: board.color }}
      />
      <div className="relative">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: board.color }}
          />
          <p
            className="text-[9px] font-semibold uppercase tracking-[0.24em]"
            style={{ color: board.color }}
          >
            {board.slug.replaceAll("-", " ")} channel
          </p>
        </div>
        <h1 className="mt-2.5 text-[26px] font-semibold tracking-[-0.025em] text-ink-950">
          {board.name}
        </h1>
        <p className="mt-1.5 max-w-sm text-[12px] leading-5 text-ink-500">
          来自{board.name}的碎碎念。
        </p>
        <div className="mt-4 flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium text-white"
            style={{ backgroundColor: board.color }}
          >
            <Radio className="h-2.5 w-2.5" strokeWidth={2.4} />
            在线
          </span>
          <span className="text-[10px] text-ink-300">
            管理员是爬修女，总之有问题请找她反馈，但是她是前端半桶水，最终可能还是会选择摇人。
          </span>
        </div>
      </div>
    </section>
  );
}
