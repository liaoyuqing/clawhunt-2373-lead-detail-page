import type { LeadDetail } from '../types';
import { maskPhone } from '../utils/mask';
import { STAGES } from './stages';
import { buildFollows } from './follows';

/** 固定服务器时间，保证 mock 与截图可复现（全部为虚构数据）。 */
export const MOCK_SERVER_TIME = '2026-11-26T10:00:00+08:00';

/** 3 条线索：进行中、含作废跟进、公海（本文件只产出服务端记录，含原始号码）。 */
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
