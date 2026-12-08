/**
 * 统计内容的有效字数：去掉首尾空白后按 Unicode 码点计数（emoji 算 1 个字符）。
 * 用于「少于 10 字不计入有效跟进」的口径，纯空格 trim 后为 0 字。
 */
export function countChars(input: string): number {
  return Array.from(String(input ?? '').trim()).length;
}

/** 有效跟进字数下界，严格小于该值即「不计入有效跟进」。 */
export const EFFECTIVE_MIN_CHARS = 10;

export function isEffectiveFollowUp(input: string): boolean {
  return countChars(input) >= EFFECTIVE_MIN_CHARS;
}
