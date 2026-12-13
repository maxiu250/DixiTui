import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function RoleBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-midnight-100 bg-midnight-50 px-1.5 py-0.5 text-[10px] font-medium leading-none text-midnight-700",
        className,
      )}
      title="机构公关账号"
    >
      <ShieldCheck className="h-2.5 w-2.5" strokeWidth={2.4} />
      公关账号
    </span>
  );
}
