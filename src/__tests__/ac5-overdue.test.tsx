import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LeadHeader, overdueText } from '../components/LeadHeader';
import { fetchLeadDetail, MOCK_SERVER_TIME } from '../mocks/leadDetail';
import type { ClientLeadDetail } from '../types';

const base = fetchLeadDetail('L-2026-0087')!;

/** 以服务端时间为基准造一条线索，deadlineOffsetMs 为负表示已超时。 */
function makeLead(deadlineOffsetMs: number): ClientLeadDetail {
  const server = new Date(MOCK_SERVER_TIME).getTime();
  const deadline = new Date(server + deadlineOffsetMs).toISOString();
  return { ...base, serverTime: MOCK_SERVER_TIME, nextFollowDeadline: deadline };
}

const STAGE_LABEL = '参观';

describe('AC5 页头超时标记（按服务器时间计算）', () => {
  it('超时 5 小时：渲染红色徽标「已超时 5 小时」', () => {
    const lead = makeLead(-5 * 3600000);
    render(<LeadHeader lead={lead} currentStageLabel={STAGE_LABEL} />);
    const badge = screen.getByTestId('overdue-badge');
    expect(badge).toHaveTextContent('已超时 5 小时');
    expect(badge).toHaveAttribute('role', 'status');
    expect(screen.getByTestId('lead-header')).toHaveAttribute('data-overdue', 'true');
    expect(overdueText(lead)).toBe('已超时 5 小时');
    // mock 里的 L-2026-0099 即 5 小时超时，截图 overdue-badge.png 同源
    expect(overdueText(fetchLeadDetail('L-2026-0099')!)).toBe('已超时 5 小时');
  });

  it('未超时（时限等于服务器时间）：不渲染徽标', () => {
    const lead = makeLead(0);
    render(<LeadHeader lead={lead} currentStageLabel={STAGE_LABEL} />);
    expect(screen.queryByTestId('overdue-badge')).toBeNull();
    expect(screen.getByTestId('lead-header')).toHaveAttribute('data-overdue', 'false');
    expect(overdueText(lead)).toBeNull();
  });

  it('超时不足 1 小时（差 30 分钟）：渲染「已超时 1 小时内」', () => {
    const lead = makeLead(-30 * 60000);
    render(<LeadHeader lead={lead} currentStageLabel={STAGE_LABEL} />);
    expect(screen.getByTestId('overdue-badge')).toHaveTextContent('已超时 1 小时内');
    expect(overdueText(lead)).toBe('已超时 1 小时内');
  });
});