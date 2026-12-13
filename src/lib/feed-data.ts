import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Board,
  FeedPost,
  ProfileRole,
  RawFeedRow,
} from "@/lib/types";

export const FEED_PAGE_SIZE = 12;

export const FEED_POST_SELECT = `
  id,
  board_id,
  author_id,
  nickname,
  content,
  image_url,
  created_at,
  boards!inner (
    id,
    slug,
    name,
    color,
    sort_order
  ),
  post_likes ( count ),
  comments ( count )
`;

interface FetchPostsOptions {
  boardId?: string;
  limit?: number;
  offset?: number;
  currentUserId?: string | null;
}

interface FetchPostsResult {
  posts: FeedPost[];
  error: string | null;
}

function firstRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function aggregateCount(value: { count: number | string }[] | null | undefined) {
  const count = value?.[0]?.count;
  const parsed = Number(count ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function fetchBoards(
  client: SupabaseClient,
): Promise<{ boards: Board[]; error: string | null }> {
  const { data, error } = await client
    .from("boards")
    .select("id, slug, name, color, sort_order")
    .order("sort_order", { ascending: true });

  if (error) {
    return { boards: [], error: error.message };
  }

  return { boards: (data ?? []) as Board[], error: null };
}

export async function fetchPostsPage(
  client: SupabaseClient,
  {
    boardId,
    limit = FEED_PAGE_SIZE,
    offset = 0,
    currentUserId = null,
  }: FetchPostsOptions = {},
): Promise<FetchPostsResult> {
  let query = client
    .from("posts")
    .select(FEED_POST_SELECT)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (boardId) {
    query = query.eq("board_id", boardId);
  }

  const { data, error } = await query;

  if (error) {
    return { posts: [], error: error.message };
  }

  const rows = (data ?? []) as unknown as RawFeedRow[];
  if (rows.length === 0) {
    return { posts: [], error: null };
  }

  const authorIds = Array.from(new Set(rows.map((row) => row.author_id)));
  const postIds = rows.map((row) => row.id);

  const [profilesResult, likesResult] = await Promise.all([
    client.from("profiles").select("id, nickname, role").in("id", authorIds),
    currentUserId
      ? client
          .from("post_likes")
          .select("post_id")
          .eq("user_id", currentUserId)
          .in("post_id", postIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const roleByAuthor = new Map<string, ProfileRole>();
  for (const profile of profilesResult.data ?? []) {
    roleByAuthor.set(
      (profile as { id: string }).id,
      (profile as { role: ProfileRole }).role,
    );
  }

  const likedPostIds = new Set(
    (likesResult.data ?? []).map((like) => (like as { post_id: string }).post_id),
  );

  const posts = rows.flatMap((row): FeedPost[] => {
    const board = firstRelation(row.boards);
    if (!board) return [];

    return [
      {
        id: row.id,
        board_id: row.board_id,
        author_id: row.author_id,
        nickname: row.nickname,
        content: row.content,
        image_url: row.image_url,
        created_at: row.created_at,
        board,
        authorRole: roleByAuthor.get(row.author_id) ?? "citizen",
        likeCount: aggregateCount(row.post_likes),
        commentCount: aggregateCount(row.comments),
        likedByMe: likedPostIds.has(row.id),
      },
    ];
  });

  return { posts, error: null };
}
