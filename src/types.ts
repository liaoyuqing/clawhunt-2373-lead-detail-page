export type LeadStatus = 'normal' | 'public_pool';

export interface StageDef {
  seq: number;
  key: string;
  label: string;
  /** 是否已到达（进入过该阶段） */
  reached: boolean;
  /** 进入该阶段的时间，仅 reached 时有值 */
  enteredAt?: string;
}

export interface MissingCondition {
  key: string;
  label: string;
}

export interface StageCheckResult {
  targetSeq: number;
  missing: MissingCondition[];
}

export type FollowType = 'phone' | 'visit' | 'wechat' | 'email' | 'meeting' | 'system';

export interface FollowImage {
  id: string;
  name: string;
  /** 缩略图地址（本地资源或 dataURL），仅用于展示 */
  thumb: string;
}

export interface FollowRecord {
  id: string;
  type: FollowType;
  /** 发生时间（ISO 字符串） */
  occurredAt: string;
  content: string;
  resultTag?: string;
  images: FollowImage[];
  /** 作废记录：置灰并展示作废原因 */
  voided?: boolean;
  voidReason?: string;
  /** system 类型：灰色小字 */
  system?: boolean;
}

export interface VisitRecord {
  id: string;
  visitedAt: string;
  visitor: string;
  summary: string;
}

export interface QuoteRecord {
  id: string;
  quotedAt: string;
  amountFen: number;
  status: '草稿' | '已报价' | '已签订' | '已作废';
  contractNo?: string;
}

export interface OwnerLogRecord {
  id: string;
  at: string;
  fromOwner: string;
  toOwner: string;
  action: string;
}

export interface LeadDetail {
  id: string;
  status: LeadStatus;
  companyName: string;
  industry: string;
  source: string;
  ownerName: string;
  reportedAt: string;
  /** 服务器时间（ISO），用于计算距回收天数与 48 小时下界，不使用本地时钟 */
  serverTime: string;
  /** 距回收剩余天数（由 server 判定，前端据此展示） */
  recycleInDays: number;
  /** 下次跟进时限（ISO）。serverTime 晚于它即为超时，红色「已超时 X 小时」 */
  nextFollowDeadline: string;
  currentStageSeq: number;
  /** 当前阶段已停留分钟数 */
  stageStayMinutes: number;
  stages: StageDef[];
  /** 原始手机号，仅在 mapper 内部使用，绝不进入渲染树 */
  phoneRaw: string;
  /** 展示用手机号，已经过脱敏（mapper 产出） */
  phoneMasked: string;
  follows: FollowRecord[];
  visits: VisitRecord[];
  quotes: QuoteRecord[];
  ownerLogs: OwnerLogRecord[];
}

/**
 * 客户端可见的线索详情：号码已在服务端映射层脱敏，类型里根本没有 phoneRaw 字段。
 * 页面与组件只用这个类型，原始号码只存在于服务端记录（LeadDetail）中。
 */
export type ClientLeadDetail = Omit<LeadDetail, 'phoneRaw'>;

export interface FollowDraft {
  type: FollowType;
  occurredAt: string;
  content: string;
  resultTag?: string;
  /** 下次跟进时间（默认 server_time + 24h，不得早于 server_time） */
  nextFollowTime?: string;
  images: FollowImage[];
}