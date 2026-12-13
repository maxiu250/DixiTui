import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/env";
import type { Profile } from "@/lib/types";

function redirectWithCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  search = "",
) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = search;

  const redirectResponse = NextResponse.redirect(url);
  response.cookies.getAll().forEach(({ name, value, ...options }) => {
    redirectResponse.cookies.set(name, value, options);
  });

  return redirectResponse;
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured) {
    return supabaseResponse;
  }

  const { url, anonKey } = getSupabaseConfig();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    return supabaseResponse;
  }

  const { pathname, search } = request.nextUrl;
  const isApprovalGated =
    pathname === "/feed" ||
    pathname.startsWith("/feed/") ||
    pathname === "/board" ||
    pathname.startsWith("/board/");
  const isPendingPage = pathname === "/pending";

  if (!user) {
    if (isPendingPage) {
      return redirectWithCookies(
        request,
        supabaseResponse,
        "/auth",
        `?next=${encodeURIComponent("/pending")}`,
      );
    }
    return supabaseResponse;
  }

  if (!isApprovalGated && !isPendingPage) {
    return supabaseResponse;
  }

  let profile: Profile | null = null;
  try {
    const { data } = await supabase.rpc("get_my_profile");
    profile = (data ?? null) as Profile | null;
  } catch {
    profile = null;
  }

  if (isApprovalGated && profile?.status !== "approved") {
    return redirectWithCookies(request, supabaseResponse, "/pending");
  }

  if (isPendingPage && profile?.status === "approved") {
    return redirectWithCookies(request, supabaseResponse, "/feed");
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
