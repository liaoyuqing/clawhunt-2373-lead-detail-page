import type { LeadDetail } from '../types';

/** 中国大陆手机号：11 位、1 开头、第二位 3-9。 */
const CN_MOBILE = /^1[3-9]\d{9}$/;

/**
 * 手机号脱敏：固定 4 个星号 + 后 4 位（如 13812345678 → ****5678）。
 * 在数据映射层调用，渲染层只拿脱敏后的值，不做 CSS 遮挡。
 * 映射层只接收校验通过的号码，未通过不保留任何片段：
 * 先去非数字字符、兼容 +86 前缀，再要求整串匹配 11 位大陆手机号，
 * 否则一律输出 ****（长度 ≥8 不足以判定，15 位脏串的后 4 位同样不露出）。
 */
export function maskPhone(raw: string | null | undefined): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  const local = digits.length === 13 && digits.startsWith('86') ? digits.slice(2) : digits;
  if (!CN_MOBILE.test(local)) return '****';
  return '****' + local.slice(-4);
}

/** 公海线索判定：只显示脱敏信息与「领取」按钮。 */
export function isPublicPool(lead: Pick<LeadDetail, 'status'>): boolean {
  return lead.status === 'public_pool';
}
