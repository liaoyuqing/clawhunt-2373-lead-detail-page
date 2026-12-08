import React from 'react';
import type { VisitRecord } from '../../types';
import { fmtTime } from '../../utils/leadTime';

interface Props {
  visits: VisitRecord[];
  onOpenCalendar: (visitedAt: string) => void;
}

/** 参观记录：只读列表，点击跳转到参观日历对应日期。 */
export function VisitsTab({ visits, onOpenCalendar }: Props) {
  if (visits.length === 0) return <div className="empty">暂无参观记录</div>;
  return (
    <ul className="row-list" data-testid="visits-tab">
      {visits.map(v => (
        <li key={v.id} className="row-item">
          <div className="row-main">
            <span className="row-time">{fmtTime(v.visitedAt)}</span>
            <span className="row-text">{v.summary}</span>
            <span className="row-sub">参观人：{v.visitor}</span>
          </div>
          <button className="link-btn" onClick={() => onOpenCalendar(v.visitedAt)}>查看参观日历</button>
        </li>
      ))}
    </ul>
  );
}
