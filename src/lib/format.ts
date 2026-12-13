export function formatRelativeTime(
  input: string | Date,
  now: number = Date.now(),
): string {
  const date = input instanceof Date ? input : new Date(input);
  const time = date.getTime();

  if (Number.isNaN(time)) return "";

  const diff = now - time;
  const future = diff < 0;
  const absoluteDiff = Math.abs(diff);

  if (absoluteDiff < 60_000) return "刚刚";

  const minutes = Math.floor(absoluteDiff / 60_000);
  if (minutes < 60) return future ? `${minutes}分钟后` : `${minutes}分钟前`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return future ? `${hours}小时后` : `${hours}小时前`;

  const days = Math.floor(hours / 24);
  if (days < 7) return future ? `${days}天后` : `${days}天前`;

  const currentYear = new Date(now).getFullYear();
  const dateYear = date.getFullYear();

  if (dateYear === currentYear) {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  return `${dateYear}年${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatAbsoluteTime(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatJoinDate(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
  }).format(date);
}
