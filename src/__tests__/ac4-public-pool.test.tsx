import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LeadDetailPage from '../pages/sales/leads/detail/index';
import { LEADS } from '../mocks/leadDetail';
import { maskPhone } from '../utils/mask';

const pubLead = LEADS.find(l => l.status === 'public_pool')!;

describe('AC4 公海线索详情页手机号只显示后 4 位且有「领取」按钮', () => {
  it('maskPhone 保留后 4 位', () => {
    expect(maskPhone('13812345678')).toBe('****5678');
    expect(maskPhone('13700005678')).toBe('****5678');
    expect(maskPhone('123')).toBe('****');
  });

  it('公海页显示 ****5678，且正文不含完整号码', () => {
    render(<LeadDetailPage lead={pubLead} />);
    expect(screen.getByTestId('pub-phone')).toHaveTextContent('****5678');
    expect(document.body.textContent).not.toContain('13700005678');
  });

  it('公海页只有「领取」按钮，不渲染跟进/报价等 Tab', () => {
    render(<LeadDetailPage lead={pubLead} />);
    expect(screen.getByRole('button', { name: '领取' })).toBeEnabled();
    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.queryByTestId('timeline')).toBeNull();
  });
});
