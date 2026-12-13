const DISCLAIMER =
  "本站为非官方 DC 同人角色扮演社区，禁止以已知 DC 角色第一人称发言。请遵守社区规则，文明发言。如果违规或有任意恶意行为，将拉黑相关ip。";

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-black/[0.06] bg-white/55">
      <div className="mx-auto w-full max-w-feed px-4 py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))] sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-500">
            DiXi Tui
          </span>
        </div>

        <p className="mt-3 text-[12px] font-medium leading-5 text-ink-700">
          {DISCLAIMER}
        </p>
        <p className="mt-1.5 text-[11px] leading-5 text-ink-500">
          这是一个同人角色扮演小游戏。本网站与 DC Comics公司无任何官方关联。请以普通人身份参与。
        </p>

        <p className="mt-4 text-[10px] tracking-wide text-ink-300">
          © {new Date().getFullYear()}迪西推 · 迪西毁了我的超英梦
        </p>
      </div>
    </footer>
  );
}
