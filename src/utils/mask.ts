import type { LeadDetail } from '../types';

/**
 * 手机号脱敏：固定 4 个星号 + 后 4 位（如 13812345678 → ****5678）。
 * 在数据映射层调用，渲染层只拿脱敏后的值，不做 CSS 遮挡。
 * 位数不足 8 位时整体打码为 ****；座机同一规则保留后 4 位。
 */
export function maskPhone(raw: string | null | undefined): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length < 8) return '****';
  return '****' + digits.slice(-4);
}

/** 公海线索判定：只显示脱敏信息与「领取」按钮。 */
export function isPublicPool(lead: Pick<LeadDetail, 'status'>): boolean {
  return lead.status === 'public_pool';
}
