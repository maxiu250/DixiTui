"use client";

import { LogOut, Loader2 } from "lucide-react";
import { useState } from "react";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;
    setLoading(true);

    try {
      const supabase = getBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // 即使网络异常，也回到登录页；本地会话会由 middleware 在下一次
      // 请求时根据服务端状态重新评估。
    } finally {
      window.location.assign("/auth");
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.07] bg-white px-2.5 text-[12px] font-medium text-ink-500 transition-colors hover:border-black/[0.14] hover:text-ink-950 disabled:cursor-wait disabled:opacity-60 sm:px-3"
      aria-label="退出登录"
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
      )}
      <span>退出</span>
    </button>
  );
}
