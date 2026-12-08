import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LeadDetailPage from '../pages/sales/leads/detail/index';
import { LEADS, DEFAULT_LEAD_ID } from '../mocks/leadDetail';

const lead = LEADS.find(l => l.id === DEFAULT_LEAD_ID)!;

describe('AC3 点击未到达的阶段时 Popover 列出缺失的前置条件', () => {
  it('给定初始 stage-check(目标第 4 阶段) 时 Popover 列出两条缺失条件', async () => {
    render(<LeadDetailPage lead={lead} initialStageCheck={4} />);
    await waitFor(() => {
      const pop = screen.getByTestId('stage-popover-4');
      expect(pop).toHaveTextContent('合同已签署');
      expect(pop).toHaveTextContent('首付款已到账');
    });
  });

  it('点击未到达的第 4 阶段触发 stage-check 并弹出 Popover', async () => {
    const user = userEvent.setup();
    render(<LeadDetailPage lead={lead} />);
    const stageBtn = screen.getByRole('button', { name: /阶段 4 合同/ });
    await user.click(stageBtn);
    await waitFor(() => {
      expect(screen.getByTestId('stage-popover-4')).toHaveTextContent('合同已签署');
    });
  });

  it('点击已完成阶段不弹出缺失条件 Popover', async () => {
    const user = userEvent.setup();
    render(<LeadDetailPage lead={lead} />);
    const doneBtn = screen.getByRole('button', { name: /阶段 2 建联/ });
    await user.click(doneBtn);
    expect(screen.queryByTestId('stage-popover-2')).toBeNull();
  });
});
