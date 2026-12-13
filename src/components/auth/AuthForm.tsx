"use client";

import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  MailCheck,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  findReservedNickname,
  validateNickname,
} from "@/lib/nickname";
import { charLength, cn, truncateChars } from "@/lib/utils";

type AuthMode = "login" | "register";

interface AuthFormProps {
  configured: boolean;
  nextPath: string;
  initialMode?: AuthMode;
}

function mapAuthError(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "邮箱或密码不正确。";
  }
  if (normalized.includes("email not confirmed")) {
    return "邮箱尚未验证，请先查收验证邮件。";
  }
  if (normalized.includes("user already registered")) {
    return "该邮箱已注册，请直接登录。";
  }
  if (
    normalized.includes("password should be at least") ||
    normalized.includes("weak password")
  ) {
    return "密码至少需要 6 位。";
  }
  if (normalized.includes("database error saving new user")) {
    return "注册未完成：昵称可能已被占用，或昵称不符合社区规则。";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "请求过于频繁，请稍后再试。";
  }
  if (normalized.includes("signup is disabled")) {
    return "邮箱注册暂未开放，请联系管理员。";
  }

  return "操作失败，请稍后重试。";
}

export function AuthForm({
  configured,
  nextPath,
  initialMode = "login",
}: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(
    null,
  );
  const nicknameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setError(null);
    setConfirmationEmail(null);
    if (mode === "register") {
      window.setTimeout(() => nicknameRef.current?.focus(), 80);
    }
  }, [mode]);

  if (!configured) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-[12px] leading-6 text-amber-900">
        <p className="font-semibold">Supabase 尚未配置</p>
        <p className="mt-1 text-amber-800">
          请先创建{" "}
          <code className="rounded bg-white/70 px-1 py-0.5">.env.local</code>{" "}
          并填写项目 URL 与 anon key，然后重新启动开发服务器。
        </p>
      </div>
    );
  }

  if (confirmationEmail) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600">
          <MailCheck className="h-6 w-6" strokeWidth={1.8} />
        </span>
        <h2 className="mt-5 text-[18px] font-semibold text-ink-950">
          验证邮件已发送
        </h2>
        <p className="mt-2 max-w-sm text-[12px] leading-6 text-ink-500">
          请前往{" "}
          <span className="font-medium text-ink-900">{confirmationEmail}</span>{" "}
          完成邮箱验证。验证后再登录，账号仍需管理员审核，通过后才能发布动态。
        </p>
        <button
          type="button"
          onClick={() => {
            setConfirmationEmail(null);
            setMode("login");
          }}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-midnight px-6 text-[13px] font-medium text-white transition-colors hover:bg-midnight-700"
        >
          去登录
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  async function routeAfterLogin() {
    const supabase = getBrowserSupabaseClient();
    const { data: profile } = await supabase.rpc("get_my_profile");
    const status = (profile as { status?: string } | null)?.status;

    if (status === "approved") {
      window.location.assign(nextPath);
    } else {
      window.location.assign("/pending");
    }
  }

  async function handleLogin() {
    setError(null);

    if (!email.trim() || !password) {
      setError("请输入邮箱和密码。");
      return;
    }

    setLoading(true);
    try {
      const supabase = getBrowserSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(mapAuthError(signInError.message));
        return;
      }

      await routeAfterLogin();
    } catch {
      setError("网络连接失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister() {
    setError(null);

    const nicknameValidation = validateNickname(nickname);
    if (!nicknameValidation.valid) {
      setError(nicknameValidation.message);
      nicknameRef.current?.focus();
      return;
    }

    if (!email.trim()) {
      setError("请输入邮箱。");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("请输入有效的邮箱地址。");
      return;
    }

    if (password.length < 6) {
      setError("密码至少需要 6 位。");
      return;
    }

    setLoading(true);
    try {
      const supabase = getBrowserSupabaseClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            nickname: nickname.trim(),
          },
        },
      });

      if (signUpError) {
        setError(mapAuthError(signUpError.message));
        return;
      }

      if (data.user?.identities && data.user.identities.length === 0) {
        setError("该邮箱已注册，请直接登录。");
        return;
      }

      if (!data.session) {
        setConfirmationEmail(email.trim());
        return;
      }

      window.location.assign("/pending");
    } catch {
      setError("网络连接失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    if (mode === "login") {
      await handleLogin();
    } else {
      await handleRegister();
    }
  }

  const nicknameLength = charLength(nickname);
  const liveReservedWarning =
    mode === "register" && nickname.trim().length > 0
      ? findReservedNickname(nickname)
      : false;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-ink-300">
            {mode === "login" ? "Citizen Access" : "New Registration"}
          </p>
          <h2 className="mt-1.5 text-[21px] font-semibold tracking-[-0.02em] text-ink-950">
            {mode === "login" ? "回到首页" : "登记账号"}
          </h2>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.06] bg-white text-ink-300">
          <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
        </span>
      </div>

      <div
        role="tablist"
        aria-label="登录或注册"
        className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-black/[0.055] bg-paper/80 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => setMode("login")}
          className={cn(
            "h-9 rounded-lg text-[12px] font-medium transition-all",
            mode === "login"
              ? "bg-white text-ink-950 shadow-sm"
              : "text-ink-500 hover:text-ink-900",
          )}
        >
          登录
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => setMode("register")}
          className={cn(
            "h-9 rounded-lg text-[12px] font-medium transition-all",
            mode === "register"
              ? "bg-white text-ink-950 shadow-sm"
              : "text-ink-500 hover:text-ink-900",
          )}
        >
          注册
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5" noValidate>
        {mode === "register" ? (
          <div>
            <label
              htmlFor="nickname"
              className="block text-[11px] font-medium text-ink-700"
            >
              给自己起个炫酷网名
            </label>
            <div className="relative mt-1.5">
              <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
              <input
                ref={nicknameRef}
                id="nickname"
                name="nickname"
                type="text"
                autoComplete="nickname"
                value={nickname}
                onChange={(event) =>
                  setNickname(truncateChars(event.target.value, 20))
                }
                aria-invalid={liveReservedWarning || undefined}
                aria-describedby="nickname-hint"
                placeholder="不要使用已知迪西角色名"
                className={cn(
                  "h-11 w-full rounded-xl border bg-white pl-10 pr-14 text-[13px] text-ink-950 placeholder:text-ink-300 focus:border-midnight/25",
                  liveReservedWarning
                    ? "border-red-300 bg-red-50/30"
                    : "border-black/[0.08]",
                )}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] tabular-nums text-ink-300">
                {nicknameLength}/20
              </span>
            </div>
            <p
              id="nickname-hint"
              className={cn(
                "mt-1.5 text-[10px] leading-4",
                liveReservedWarning ? "text-red-500" : "text-ink-300",
              )}
            >
              {liveReservedWarning
                ? "昵称不能使用已知角色名"
                : "禁止使用蝙蝠侠、小丑、超人、卢瑟等已知 DC 角色名。"}
            </p>
          </div>
        ) : null}

        <div className={mode === "register" ? "mt-3.5" : ""}>
          <label
            htmlFor="email"
            className="block text-[11px] font-medium text-ink-700"
          >
            邮箱
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-black/[0.08] bg-white pl-10 pr-3.5 text-[13px] text-ink-950 placeholder:text-ink-300 focus:border-midnight/25"
            />
          </div>
        </div>

        <div className="mt-3.5">
          <label
            htmlFor="password"
            className="block text-[11px] font-medium text-ink-700"
          >
            密码
          </label>
          <div className="relative mt-1.5">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === "register" ? "至少 6 位" : "输入密码"}
              className="h-11 w-full rounded-xl border border-black/[0.08] bg-white pl-10 pr-11 text-[13px] text-ink-950 placeholder:text-ink-300 focus:border-midnight/25"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-300 transition-colors hover:text-ink-700"
              aria-label={showPassword ? "隐藏密码" : "显示密码"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-3.5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-[11px] leading-5 text-red-600"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-midnight px-5 text-[13px] font-medium text-white shadow-sm transition-all hover:bg-midnight-700 disabled:cursor-wait disabled:opacity-70"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          )}
          {loading
            ? mode === "login"
              ? "登录中…"
              : "登记中…"
            : mode === "login"
              ? "登录"
              : "注册账号"}
        </button>
      </form>

      {mode === "register" ? (
        <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50/65 px-3 py-2.5">
          <p className="text-[10px] leading-4 text-amber-800">
            注册后账号默认为“待审核”，需管理员审核通过后才能发帖、点赞和评论。
          </p>
        </div>
      ) : (
        <p className="mt-4 text-center text-[10px] leading-5 text-ink-300">
          登录即表示同意社区所有合理或不合理规则。
          <br />
          请勿以已知 DC 角色第一人称发言。
        </p>
      )}
    </div>
  );
}
