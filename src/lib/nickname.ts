/**
 * 前端昵称黑名单。数据库 trigger 中保留了一份等价的兜底校验，
 * 即使绕过页面直接调用 Auth API，也不能使用这些昵称。
 */
export const RESERVED_NICKNAMES = [
  // 中文角色名 / 常用译名
  "蝙蝠侠",
  "布鲁斯韦恩",
  "小丑",
  "小丑女",
  "哈莉奎茵",
  "超人",
  "克拉克肯特",
  "莱克斯卢瑟",
  "卢瑟",
  "罗宾",
  "猫女",
  "神奇女侠",
  "海王",
  "闪电侠",
  "绿灯侠",
  "钢骨",
  "达克赛德",
  "毒藤女",
  "急冻人",
  "稻草人",
  "贝恩",
  "企鹅人",
  "谜语人",
  "双面人",
  "佐德",
  "布莱尼亚克",
  "蝙蝠女",
  "夜翼",
  "红头罩",
  "丧钟",
  "绿箭侠",
  "黑金丝雀",
  "火星猎人",
  "沙赞",
  "康斯坦丁",
  // 英文角色名 / 别名（保证中英混合昵称也能命中）
  "batman",
  "brucewayne",
  "joker",
  "harleyquinn",
  "superman",
  "clarkkent",
  "lexluthor",
  "luthor",
  "robin",
  "catwoman",
  "wonderwoman",
  "aquaman",
  "theflash",
  "flash",
  "greenlantern",
  "cyborg",
  "darkseid",
  "poisonivy",
  "mrfreeze",
  "scarecrow",
  "bane",
  "penguin",
  "riddler",
  "twoface",
  "generalzod",
  "brainiac",
  "batgirl",
  "nightwing",
  "redhood",
  "deathstroke",
  "greenarrow",
  "blackcanary",
  "martianmanhunter",
  "shazam",
  "constantine",
] as const;

const normalizedReservedNames = RESERVED_NICKNAMES.map((name) =>
  name
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\s\p{P}\p{S}]/gu, ""),
);

export function normalizeNickname(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\s\p{P}\p{S}]/gu, "");
}

export function findReservedNickname(value: string) {
  const normalized = normalizeNickname(value);
  return normalizedReservedNames.some((name) => normalized.includes(name));
}

export type NicknameValidation =
  | { valid: true }
  | { valid: false; message: string };

export function validateNickname(value: string): NicknameValidation {
  const nickname = value.trim();
  const length = Array.from(nickname).length;

  if (length === 0) {
    return { valid: false, message: "请输入昵称" };
  }

  if (length < 2) {
    return { valid: false, message: "昵称至少需要 2 个字符" };
  }

  if (length > 20) {
    return { valid: false, message: "昵称最多 20 个字符" };
  }

  if (findReservedNickname(nickname)) {
    return { valid: false, message: "昵称不能使用已知角色名" };
  }

  return { valid: true };
}
