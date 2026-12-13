import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AuthState, Profile } from "@/lib/types";

const EMPTY_AUTH_STATE: AuthState = {
  configured: false,
  user: null,
  profile: null,
  isApproved: false,
};

export const getAuthState = cache(async (): Promise<AuthState> => {
  if (!isSupabaseConfigured) {
    return EMPTY_AUTH_STATE;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true,
      user: null,
      profile: null,
      isApproved: false,
    };
  }

  const { data: profileData } = await supabase.rpc("get_my_profile");
  const profile = (profileData ?? null) as Profile | null;

  return {
    configured: true,
    user: {
      id: user.id,
      email: user.email ?? null,
    },
    profile,
    isApproved: profile?.status === "approved",
  };
});
