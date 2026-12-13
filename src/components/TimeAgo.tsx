"use client";

import { useEffect, useState } from "react";
import { formatAbsoluteTime, formatRelativeTime } from "@/lib/format";

export function TimeAgo({
  date,
  className,
}: {
  date: string;
  className?: string;
}) {
  const [label, setLabel] = useState(() => formatRelativeTime(date));

  useEffect(() => {
    setLabel(formatRelativeTime(date));
    const timer = window.setInterval(() => {
      setLabel(formatRelativeTime(date));
    }, 60_000);

    return () => window.clearInterval(timer);
  }, [date]);

  return (
    <time
      dateTime={date}
      title={formatAbsoluteTime(date)}
      className={className}
      suppressHydrationWarning
    >
      {label}
    </time>
  );
}
