import type {
  ClientLeadDetail,
  LeadDetail,
  FollowRecord,
  FollowImage,
  StageDef,
  StageCheckResult,
  MissingCondition,
} from '../types';
import { maskPhone } from '../utils/mask';

/** 固定服务器时间，保证 mock 与截图可复现（全部为虚构数据）。 */
export const MOCK_SERVER_TIME = '2026-11-26T10:00:00+08:00';

/** 6 个阶段定义（seq 从 1 开始）。 */
const STAGES: StageDef[] = [
  { seq: 1, key: 'report', label: '报备', reached: true, enteredAt: '2026-11-10T09:12:00+08:00' },
  { seq: 2, key: 'contact', label: '建联', reached: true, enteredAt: '2026-11-12T14:30:00+08:00' },
  { seq: 3, key: 'visit', label: '参观', reached: true, enteredAt: '2026-11-18T10:05:00+08:00' },
  { seq: 4, key: 'contract', label: '合同', reached: false },
  { seq: 5, key: 'payment', label: '回款', reached: false },
  { seq: 6, key: 'settle', label: '入驻', reached: false },
];

/** 生成纯色 dataURL 缩略图，避免依赖二进制资源（8 张图均为纯色色块，非真实照片）。 */
function swatch(color: string, label: string): FollowImage {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' fill='${color}'/><text x='48' y='54' font-size='13' fill='#ffffff' text-anchor='middle' font-family='sans-serif'>${label}</text></svg>`;
  return { id: 'img-' + label, name: label + '.svg', thumb: 'data:image/svg+xml;utf8,' + encodeURIComponent(svg) };
}

/** 14 条跟进（含 8 张图、2 条作废、2 条 system）。 */
function buildFollows(): FollowRecord[] {
  return [
    { id: 'f01', type: 'system', occurredAt: '2026-11-10T09:12:00+08:00', content: '线索由公海领取，归属变更为「陈嘉禾」', images: [], system: true },
    { id: 'f02', type: 'phone', occurredAt: '2026-11-10T11:20:00+08:00', content: '首次电话沟通，确认对方为园区运营负责人，有扩租意向', resultTag: '有意向', images: [] },
    { id: 'f03', type: 'wechat', occurredAt: '2026-11-11T16:40:00+08:00', content: '加微信，发送会员空间介绍资料与场地平面图', resultTag: '已发送资料', images: [swatch('#5b8def', '平面图')] },
    { id: 'f04', type: 'visit', occurredAt: '2026-11-18T10:05:00+08:00', content: '客户到访参观 A 座 12 层与共享会议区，重点看采光与工位数', resultTag: '已参观', images: [swatch('#46b98a', '现场1'), swatch('#e6a23c', '现场2')] },
    { id: 'f05', type: 'meeting', occurredAt: '2026-11-19T15:00:00+08:00', content: '需求评审会：确认 60 个工位 + 2 间独立办公室，预算区间已明确', resultTag: '需求确认', images: [swatch('#eb6f92', '会议白板')] },
    { id: 'f06', type: 'phone', occurredAt: '2026-11-20T09:30:00+08:00', content: '短', resultTag: '未接通', images: [], voided: true, voidReason: '内容不足 10 字且未接通，判定为无效跟进，已作废' },
    { id: 'f07', type: 'email', occurredAt: '2026-11-20T18:10:00+08:00', content: '邮件发送正式报价单 PDF 与合同模板，请对方走内部审批', resultTag: '已报价', images: [swatch('#3b7dd8', '报价单')] },
    { id: 'f08', type: 'wechat', occurredAt: '2026-11-21T10:15:00+08:00', content: '客户反馈报价偏高，希望增加免租期，已记录待谈', resultTag: '待议价', images: [] },
    { id: 'f09', type: 'phone', occurredAt: '2026-11-22T14:20:00+08:00', content: '二次电话：对方内部已同意方案，进入法务审核阶段', resultTag: '推进中', images: [swatch('#d4820f', '审批截图')] },
    { id: 'f10', type: 'meeting', occurredAt: '2026-11-23T11:00:00+08:00', content: '线下面谈免租期与付款节奏，达成 1 个月免租 + 押二付三', resultTag: '条件确认', images: [swatch('#2f9e6e', '会谈纪要')] },
    { id: 'f11', type: 'system', occurredAt: '2026-11-23T11:05:00+08:00', content: '阶段由「参观」推进至「合同」，操作人：陈嘉禾', images: [], system: true },
    { id: 'f12', type: 'email', occurredAt: '2026-11-24T09:40:00+08:00', content: '发送合同终稿，等待对方盖章回传', resultTag: '合同待签', images: [swatch('#6d5bd0', '合同终稿')] },
    { id: 'f13', type: 'phone', occurredAt: '2026-11-24T10:10:00+08:00', content: '无', resultTag: '误拨', images: [], voided: true, voidReason: '误拨空号，非有效沟通，已作废' },
    { id: 'f14', type: 'wechat', occurredAt: '2026-11-25T17:30:00+08:00', content: '对方确认本周五前完成盖章，请提前准备入驻物料', resultTag: '待签约', images: [] },
  ];
}

/** 3 条线索：进行中、公海、含作废跟进（进行中本条已含 2 条作废）。 */
function buildLeads(): LeadDetail[] {
  const onGoing: LeadDetail = {
    id: 'L-2026-0087',
    status: 'normal',
    companyName: '云栖智造科技（虚构）',
    industry: '智能制造',
    source: '渠道推荐',
    ownerName: '陈嘉禾',
    reportedAt: '2026-11-10T09:12:00+08:00',
    serverTime: MOCK_SERVER_TIME,
    recycleInDays: 6,
    nextFollowDeadline: '2026-11-26T13:00:00+08:00',
    currentStageSeq: 3,
    stageStayMinutes: 5 * 60 + 20,
    stages: STAGES,
    phoneRaw: '13812345678',
    phoneMasked: maskPhone('13812345678'),
    follows: buildFollows(),
    visits: [
      { id: 'v1', visitedAt: '2026-11-18T10:05:00+08:00', visitor: '陈嘉禾', summary: '到访 A 座 12 层与共享会议区' },
      { id: 'v2', visitedAt: '2026-11-23T11:00:00+08:00', visitor: '陈嘉禾', summary: '面谈免租期与付款节奏' },
    ],
    quotes: [
      { id: 'q1', quotedAt: '2026-11-20T18:10:00+08:00', amountFen: 18600000, status: '已报价', contractNo: 'HT-2026-0231' },
      { id: 'q2', quotedAt: '2026-11-24T09:40:00+08:00', amountFen: 17940000, status: '已签订', contractNo: 'HT-2026-0231' },
    ],
    ownerLogs: [
      { id: 'o1', at: '2026-11-10T09:12:00+08:00', fromOwner: '公海', toOwner: '陈嘉禾', action: '领取' },
      { id: 'o2', at: '2026-11-18T10:05:00+08:00', fromOwner: '陈嘉禾', toOwner: '陈嘉禾', action: '阶段推进至参观' },
    ],
  };

  const publicPool: LeadDetail = {
    id: 'L-2026-0112',
    status: 'public_pool',
    companyName: '滨海新材料（虚构）',
    industry: '新材料',
    source: '展会获客',
    ownerName: '（公海未分配）',
    reportedAt: '2026-11-08T15:20:00+08:00',
    serverTime: MOCK_SERVER_TIME,
    recycleInDays: 2,
    nextFollowDeadline: '2026-11-27T06:00:00+08:00',
    currentStageSeq: 1,
    stageStayMinutes: 30,
    stages: STAGES.map(s => ({ ...s, reached: s.seq === 1, enteredAt: s.seq === 1 ? '2026-11-08T15:20:00+08:00' : undefined })),
    phoneRaw: '13700005678',
    phoneMasked: maskPhone('13700005678'),
    follows: [],
    visits: [],
    quotes: [],
    ownerLogs: [],
  };

  const voidedLead: LeadDetail = {
    id: 'L-2026-0099',
    status: 'normal',
    companyName: '澄明文化传播（虚构）',
    industry: '文化传媒',
    source: '官网留资',
    ownerName: '林晚',
    reportedAt: '2026-11-05T13:00:00+08:00',
    serverTime: MOCK_SERVER_TIME,
    recycleInDays: 1,
    nextFollowDeadline: '2026-11-26T05:00:00+08:00',
    currentStageSeq: 2,
    stageStayMinutes: 60 * 26,
    stages: STAGES.map(s => ({ ...s, reached: s.seq <= 2, enteredAt: s.seq === 1 ? '2026-11-05T13:00:00+08:00' : s.seq === 2 ? '2026-11-07T09:00:00+08:00' : undefined })),
    phoneRaw: '13688881234',
    phoneMasked: maskPhone('13688881234'),
    follows: [
      { id: 'g1', type: 'phone', occurredAt: '2026-11-07T09:10:00+08:00', content: '首次接触，对方表示暂不需要扩租', resultTag: '暂无意向', images: [] },
      { id: 'g2', type: 'wechat', occurredAt: '2026-11-08T10:00:00+08:00', content: '发', resultTag: '无效', images: [], voided: true, voidReason: '内容不足 10 字，判定无效并作废' },
    ],
    visits: [],
    quotes: [],
    ownerLogs: [{ id: 'go1', at: '2026-11-05T13:00:00+08:00', fromOwner: '公海', toOwner: '林晚', action: '领取' }],
  };

  return [onGoing, voidedLead, publicPool];
}

export const LEADS: LeadDetail[] = buildLeads();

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

/** 缺失前置条件（按目标阶段返回）。 */
const MISSING: Record<number, MissingCondition[]> = {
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