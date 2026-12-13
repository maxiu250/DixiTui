export type ProfileRole = "citizen" | "pr";
export type ProfileStatus = "pending" | "approved" | "rejected";

export interface Board {
  id: string;
  slug: string;
  name: string;
  color: string;
  sort_order: number;
}

export interface BoardSummary {
  id: string;
  slug: string;
  name: string;
  color: string;
  sort_order: number;
}

export interface Profile {
  id: string;
  nickname: string;
  role: ProfileRole;
  status: ProfileStatus;
  created_at: string;
}

export interface AuthState {
  configured: boolean;
  user: {
    id: string;
    email: string | null;
  } | null;
  profile: Profile | null;
  isApproved: boolean;
}

export interface FeedPost {
  id: string;
  board_id: string;
  author_id: string;
  nickname: string;
  content: string;
  image_url: string | null;
  created_at: string;
  board: BoardSummary;
  authorRole: ProfileRole;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

export interface CommentItem {
  id: string;
  post_id: string;
  author_id: string;
  nickname: string;
  content: string;
  created_at: string;
}

export interface RawFeedRow {
  id: string;
  board_id: string;
  author_id: string;
  nickname: string;
  content: string;
  image_url: string | null;
  created_at: string;
  boards:
    | {
        id: string;
        slug: string;
        name: string;
        color: string;
        sort_order: number;
      }
    | {
        id: string;
        slug: string;
        name: string;
        color: string;
        sort_order: number;
      }[]
    | null;
  post_likes?: { count: number | string }[] | null;
  comments?: { count: number | string }[] | null;
}
