import type { StageDef, MissingCondition, StageCheckResult } from '../types';

/**
 * 6 个阶段定义（seq 从 1 开始）。mock 线索共用这组定义，
 * reached / enteredAt 由各条线索按自身进度覆盖。
 */
export const STAGES: StageDef[] = [
  { seq: 1, key: 'report', label: '报备', reached: true, enteredAt: '2026-11-10T09:12:00+08:00' },
  { seq: 2, key: 'contact', label: '建联', reached: true, enteredAt: '2026-11-12T14:30:00+08:00' },
  { seq: 3, key: 'visit', label: '参观', reached: true, enteredAt: '2026-11-18T10:05:00+08:00' },
  { seq: 4, key: 'contract', label: '合同', reached: false },
  { seq: 5, key: 'payment', label: '回款', reached: false },
  { seq: 6, key: 'settle', label: '入驻', reached: false },
];

/** 缺失前置条件（按目标阶段返回），模拟后端规则表。 */
export const MISSING: Record<number, MissingCondition[]> = {
  4: [
    { key: 'contract_signed', label: '合同已签署' },
    { key: 'deposit_paid', label: '首付款已到账' },
  ],
  5: [
    { key: 'contract_signed', label: '合同已签署' },
    { key: 'deposit_paid', label: '首付款已到账' },
    { key: 'invoice_issued', label: '发票已开具' },
  ],
  6: [
    { key: 'contract_signed', label: '合同已签署' },
    { key: 'deposit_paid', label: '首付款已到账' },
    { key: 'move_in_date', label: '入驻日期已确认' },
  ],
};

/** 模拟 GET /api/sales/leads/{id}/stage-check?target={seq}。 */
export function mockStageCheck(leadId: string, targetSeq: number): Promise<StageCheckResult> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ targetSeq, missing: MISSING[targetSeq] ?? [] });
    }, 20);
  });
}
