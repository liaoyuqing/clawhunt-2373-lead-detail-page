import React from 'react';
import { Tag } from 'tdesign-react';
import type { QuoteRecord } from '../../types';
import { fmtTime } from '../../utils/leadTime';

interface Props {
  quotes: QuoteRecord[];
  onOpenQuote: (id: string) => void;
  onOpenContract: (contractNo: string) => void;
}

function yuan(fen: number): string {
  return '¥' + (fen / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2 });
}

const STATUS_THEME: Record<QuoteRecord['status'], 'default' | 'primary' | 'success' | 'warning'> = {
  草稿: 'default',
  已报价: 'primary',
  已签订: 'success',
  已作废: 'warning',
};

/** 报价与合同：只读列表，点击跳转报价页与合同页。 */
export function QuotesTab({ quotes, onOpenQuote, onOpenContract }: Props) {
  if (quotes.length === 0) return <div className="empty">暂无报价与合同</div>;
  return (
    <ul className="row-list" data-testid="quotes-tab">
      {quotes.map(q => (
        <li key={q.id} className="row-item">
          <div className="row-main">
            <span className="row-time">{fmtTime(q.quotedAt)}</span>
            <span className="row-text row-amount">{yuan(q.amountFen)}</span>
            <Tag size="small" theme={STATUS_THEME[q.status]} variant="light">{q.status}</Tag>
            {q.contractNo && <span className="row-sub">合同号 {q.contractNo}</span>}
          </div>
          <div className="row-actions">
            <button className="link-btn" onClick={() => onOpenQuote(q.id)}>查看报价</button>
            {q.contractNo && (
              <button className="link-btn" onClick={() => onOpenContract(q.contractNo as string)}>查看合同</button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
