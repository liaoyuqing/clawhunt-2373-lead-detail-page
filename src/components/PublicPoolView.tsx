import React, { useState } from 'react';
import { Button, Tag, MessagePlugin } from 'tdesign-react';
import type { ClientLeadDetail } from '../types';
import { fmtTime } from '../utils/leadTime';

interface Props {
  lead: ClientLeadDetail;
  /** 领取成功回调；接口冲突时传 409 语义 */
  onClaim: (id: string) => Promise<{ ok: boolean; conflict?: boolean }>;
}

/**
 * 公海线索详情：只显示脱敏信息与「领取」按钮；
 * 不渲染跟进时间线与报价合同 Tab；手机号已在 mapper 层脱敏。
 */
export function PublicPoolView({ lead, onClaim }: Props) {
  const [claiming, setClaiming] = useState(false);
  const [readonly, setReadonly] = useState(false);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const res = await onClaim(lead.id);
      if (!res.ok && res.conflict) {
        MessagePlugin.warning('该线索已被他人领取');
        setReadonly(true);
      } else if (res.ok) {
        MessagePlugin.success('领取成功，正在刷新…');
      }
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="public-pool" data-testid="public-pool-view">
      <div className="pp-banner">该线索位于公海，仅展示脱敏信息；领取后方可查看完整详情。</div>
      <header className="lead-header">
        <div className="lh-row lh-top">
          <h1 className="lh-title">{lead.companyName}</h1>
          <Tag variant="light" theme="warning">公海线索</Tag>
        </div>
        <div className="lh-metrics">
          <div className="lh-metric"><span className="lh-mk">行业</span><span className="lh-mv">{lead.industry}</span></div>
          <div className="lh-metric"><span className="lh-mk">来源</span><span className="lh-mv">{lead.source}</span></div>
          <div className="lh-metric"><span className="lh-mk">报备时间</span><span className="lh-mv">{fmtTime(lead.reportedAt)}</span></div>
          <div className="lh-metric"><span className="lh-mk">联系电话</span><span className="lh-mv" data-testid="pub-phone">{lead.phoneMasked}</span></div>
        </div>
      </header>
      <div className="pp-actions">
        <Button
          theme="primary"
          size="large"
          loading={claiming}
          disabled={readonly}
          onClick={handleClaim}
        >
          {readonly ? '已被领取' : '领取'}
        </Button>
      </div>
    </div>
  );
}