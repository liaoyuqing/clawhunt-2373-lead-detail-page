import type { ClientLeadDetail, LeadDetail } from '../types';
import { maskPhone } from '../utils/mask';
import { LEADS } from './leads';

export { LEADS, MOCK_SERVER_TIME } from './leads';
export { STAGES, MISSING, mockStageCheck } from './stages';
export { buildFollows } from './follows';

/** 服务端记录（含原始号码），只在 mock 内部使用，绝不直接交给页面。 */
function getServerRecord(id: string): LeadDetail | undefined {
  return LEADS.find(l => l.id === id);
}

/**
 * 模拟服务端取数：原始号码只在服务端内存里，函数返回前就调用 maskPhone 脱敏，
 * 返回值类型 ClientLeadDetail 里没有 phoneRaw 字段 —— 客户端从未收到完整号码。
 * 真实实现替换成 GET /api/sales/leads/{id} 即可，脱敏仍应发生在服务端。
 */
export function fetchLeadDetail(id: string): ClientLeadDetail | undefined {
  const record = getServerRecord(id);
  if (!record) return undefined;
  const { phoneRaw: serverOnlyPhone, ...clientRecord } = record;
  return { ...clientRecord, phoneMasked: maskPhone(serverOnlyPhone) };
}

/** 默认展示的进行中线索。 */
export const DEFAULT_LEAD_ID = 'L-2026-0087';
