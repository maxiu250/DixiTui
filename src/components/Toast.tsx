import { CheckCircle2 } from "lucide-react";

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div
      key={message}
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-1/2 z-[80] flex -translate-x-1/2 animate-toast-in items-center gap-2 rounded-full bg-ink-950/90 px-4 py-2.5 text-[13px] font-medium text-white shadow-float backdrop-blur-md"
    >
      <CheckCircle2 className="h-4 w-4 text-signal" strokeWidth={2.4} />
      {message}
    </div>
  );
}
