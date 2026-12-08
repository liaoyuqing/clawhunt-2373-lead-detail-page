import React from 'react';
import type { OwnerLogRecord } from '../../types';
import { fmtTime } from '../../utils/leadTime';

interface Props {
  logs: OwnerLogRecord[];
}

/** 归属日志：只读列表。 */
export function OwnerLogTab({ logs }: Props) {
  if (logs.length === 0) return <div className="empty">暂无归属变更</div>;
  return (
    <ul className="row-list" data-testid="owner-log-tab">
      {logs.map(l => (
        <li key={l.id} className="row-item">
          <div className="row-main">
            <span className="row-time">{fmtTime(l.at)}</span>
            <span className="row-text">{l.fromOwner} → {l.toOwner}</span>
            <span className="row-sub">{l.action}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
