import React from 'react';
import { Tag } from 'tdesign-react';
import type { LeadDetail } from '../types';
import { recycleText, stayText, fmtTime } from '../utils/leadTime';

interface Props {
  lead: LeadDetail;
  currentStageLabel: string;
}

/** 顶部：企业名、负责人、报备时间、距回收天数、当前阶段与停留时长、超时标记。 */
export function LeadHeader({ lead, currentStageLabel }: Props) {
  const overdue = lead.overdueHours > 0;
  return (
    <header className="lead-header" data-testid="lead-header">
      <div className="lh-row lh-top">
        <h1 className="lh-title">{lead.companyName}</h1>
        <Tag variant="light" theme="primary">{lead.industry}</Tag>
        {overdue && (
          <span className="lh-overdue" data-testid="overdue-badge">已超时 {lead.overdueHours} 小时</span>
        )}
      </div>
      <div className="lh-metrics">
        <div className="lh-metric"><span className="lh-mk">负责人</span><span className="lh-mv">{lead.ownerName}</span></div>
        <div className="lh-metric"><span className="lh-mk">报备时间</span><span className="lh-mv">{fmtTime(lead.reportedAt)}</span></div>
        <div className="lh-metric"><span className="lh-mk">回收计时</span><span className={`lh-mv${lead.recycleInDays <= 2 ? ' lh-warn' : ''}`}>{recycleText(lead.recycleInDays)}</span></div>
        <div className="lh-metric"><span className="lh-mk">当前阶段</span><span className="lh-mv">{currentStageLabel} · {stayText(lead.stageStayMinutes)}</span></div>
        <div className="lh-metric"><span className="lh-mk">联系电话</span><span className="lh-mv" data-testid="header-phone">{lead.phoneMasked}</span></div>
      </div>
    </header>
  );
}
