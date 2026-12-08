import React from 'react';
import { Tag } from 'tdesign-react';
import type { FollowRecord, FollowType } from '../types';
import { fmtTime } from '../utils/leadTime';

const TYPE_LABEL: Record<FollowType, string> = {
  phone: '电话',
  visit: '到访',
  wechat: '微信',
  email: '邮件',
  meeting: '面谈',
  system: '系统',
};

const TYPE_COLOR: Record<FollowType, string> = {
  phone: '#3b7dd8',
  visit: '#46b98a',
  wechat: '#1aad19',
  email: '#8e7bef',
  meeting: '#e6a23c',
  system: '#9aa0a6',
};

interface Props {
  records: FollowRecord[];
}

/** 跟进时间线：时间倒序；作废记录置灰并显示原因；system 用灰色小字。 */
export function Timeline({ records }: Props) {
  const sorted = [...records].sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime(),
  );
  return (
    <ul className="timeline" data-testid="timeline">
      {sorted.map(rec => {
        if (rec.system) {
          return (
            <li key={rec.id} className="tl-item tl-system" data-testid={`tl-${rec.id}`}>
              <span className="tl-system-dot" />
              <span className="tl-system-text">{fmtTime(rec.occurredAt)} · {rec.content}</span>
            </li>
          );
        }
        return (
          <li
            key={rec.id}
            className={`tl-item${rec.voided ? ' tl-voided' : ''}`}
            data-testid={`tl-${rec.id}`}
            data-voided={rec.voided ? 'true' : 'false'}
          >
            <div className="tl-icon" style={{ background: rec.voided ? '#c9ccd1' : TYPE_COLOR[rec.type] }}>
              {TYPE_LABEL[rec.type]}
            </div>
            <div className="tl-body">
              <div className="tl-head">
                <span className="tl-time">{fmtTime(rec.occurredAt)}</span>
                {rec.resultTag && (
                  <Tag size="small" variant="light" theme={rec.voided ? 'default' : 'primary'}>
                    {rec.resultTag}
                  </Tag>
                )}
                {rec.voided && <span className="tl-void-badge">已作废</span>}
              </div>
              <div className="tl-content">{rec.content}</div>
              {rec.voided && rec.voidReason && (
                <div className="tl-void-reason">作废原因：{rec.voidReason}</div>
              )}
              {rec.images.length > 0 && (
                <div className="tl-thumbs">
                  {rec.images.map(img => (
                    <img key={img.id} className="tl-thumb" src={img.thumb} alt={img.name} title={img.name} />
                  ))}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
