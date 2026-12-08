import React from 'react';
import { Tag } from 'tdesign-react';
import type { ClientLeadDetail } from '../types';
import { recycleText, stayText, fmtTime } from '../utils/leadTime';

interface Props {
  lead: ClientLeadDetail;
  currentStageLabel: string;
}

const HOUR_MS = 3600000;

/** 服务器时间与下次跟进时限的差值（毫秒），未超时为 0 或负数。 */
export function overdueDiffMs(lead: ClientLeadDetail): number {
  const server = new Date(lead.serverTime).getTime();
  const deadline = new Date(lead.nextFollowDeadline).getTime();
  if (!Number.isFinite(server) || !Number.isFinite(deadline)) return 0;
  return server - deadline;
}

/** 超时文案：整小时取整；不足 1 小时给「1 小时内」；未超时返回 null。 */
export function overdueText(lead: ClientLeadDetail): string | null {
  const diff = overdueDiffMs(lead);
  if (diff <= 0) return null;
  const hours = Math.floor(diff / HOUR_MS);
  return hours >= 1 ? `已超时 ${hours} 小时` : '已超时 1 小时内';
}

/** 顶部：企业名、负责人、报备时间、距回收天数、当前阶段与停留时长、超时标记。 */
export function LeadHeader({ lead, currentStageLabel }: Props) {
  const overdueLabel = overdueText(lead);
  return (
    <header className="lead-header" data-testid="lead-header" data-overdue={overdueLabel ? 'true' : 'false'}>
      <div className="lh-row lh-top">
        <h1 className="lh-title">{lead.companyName}</h1>
        <Tag variant="light" theme="primary">{lead.industry}</Tag>
        {overdueLabel && (
          <span className="lh-overdue" data-testid="overdue-badge" role="status">{overdueLabel}</span>
        )}
      </div>
      <div className="lh-metrics">
        <div className="lh-metric"><span className="lh-mk">负责人</span><span className="lh-mv">{lead.ownerName}</span></div>
        <div className="lh-metric"><span className="lh-mk">报备时间</span><span className="lh-mv">{fmtTime(lead.reportedAt)}</span></div>
        <div className="lh-metric"><span className="lh-mk">回收计时</span><span className={`lh-mv${lead.recycleInDays <= 2 ? ' lh-warn' : ''}`}>{recycleText(lead.recycleInDays)}</span></div>
        <div className="lh-metric"><span className="lh-mk">下次跟进</span><span className={`lh-mv${overdueLabel ? ' lh-warn' : ''}`} data-testid="next-follow">{fmtTime(lead.nextFollowDeadline)}</span></div>
        <div className="lh-metric"><span className="lh-mk">当前阶段</span><span className="lh-mv">{currentStageLabel} · {stayText(lead.stageStayMinutes)}</span></div>
        <div className="lh-metric"><span className="lh-mk">联系电话</span><span className="lh-mv" data-testid="header-phone">{lead.phoneMasked}</span></div>
      </div>
    </header>
  );
}