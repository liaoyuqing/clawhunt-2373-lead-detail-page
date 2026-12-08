import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { isDateDisabled, disabledTimeFor, followMinTime, isDateTimeDisabled } from '../utils/leadTime';
import { FollowDrawer } from '../components/FollowDrawer';
import { LEADS, DEFAULT_LEAD_ID, MOCK_SERVER_TIME } from '../mocks/leadDetail';

const server = MOCK_SERVER_TIME;

// TDesign DatePicker 的 inputProps 落在 .t-input__wrap 容器上，真正的输入框是其中的 input
function occurredInput(): HTMLInputElement {
  const labelled = screen.getByLabelText('发生时间输入') as HTMLElement;
  const input = labelled.tagName === 'INPUT' ? labelled : labelled.querySelector('input');
  return input as HTMLInputElement;
}

describe('AC2 发生时间选择器无法选择 48 小时之前的时间', () => {
  it('下界为 server_time 前 48 小时', () => {
    expect(followMinTime(server).format('YYYY-MM-DD HH:mm')).toBe('2026-11-24 10:00');
  });

  it('49 小时前的日期时间不可选；48 小时整可选（严格早于才禁）', () => {
    const at49 = dayjs(server).subtract(49, 'hour');
    const at48 = dayjs(server).subtract(48, 'hour');
    expect(isDateTimeDisabled(at49.toDate(), server)).toBe(true);
    expect(isDateTimeDisabled(at48.toDate(), server)).toBe(false);
  });

  it('下界之前的日期（跨日/跨月）整日禁用', () => {
    expect(isDateDisabled(dayjs(server).subtract(3, 'day').toDate(), server)).toBe(true);
    expect(isDateDisabled(dayjs(server).subtract(1, 'month').toDate(), server)).toBe(true);
    // 11-25 全天在下界（11-24 10:00）之后，日期可选
    expect(isDateDisabled(dayjs('2026-11-25T08:00:00+08:00').toDate(), server)).toBe(false);
  });

  it('下界当天按 10:00 限制时分秒：早于 10 点的小时禁用，10 点及之后可用', () => {
    const dt = disabledTimeFor(dayjs('2026-11-24T15:00:00+08:00').toDate(), server);
    expect(dt.hour).toContain(9);
    expect(dt.hour).not.toContain(10);
    expect(dt.hour).not.toContain(11);
    // 下界当天 09:59 仍不可选、10:00 可选
    expect(isDateTimeDisabled(dayjs('2026-11-24T09:59:00+08:00').toDate(), server)).toBe(true);
    expect(isDateTimeDisabled(dayjs('2026-11-24T10:00:00+08:00').toDate(), server)).toBe(false);
  });

  it('非下界当天的日期不额外限制时分', () => {
    const dt = disabledTimeFor(dayjs('2026-11-25T08:00:00+08:00').toDate(), server);
    expect((dt.hour ?? []).length).toBe(0);
  });

  it('抽屉内发生时间选择器默认值为服务器当前时间，并带 48 小时说明', () => {
    const lead = LEADS.find(l => l.id === DEFAULT_LEAD_ID)!;
    render(<FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={() => {}} />);
    expect(screen.getByText(/最早只能补录 48 小时前的时间/)).toBeInTheDocument();
    const input = occurredInput();
    expect(input.value).toBe('2026-11-26 10:00');
  });

  it('抽屉初始发生时间为服务器当前时间且未触发下界拒绝', () => {
    const lead = LEADS.find(l => l.id === DEFAULT_LEAD_ID)!;
    render(<FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={() => {}} />);
    const input = occurredInput();
    expect(input.value).toBe('2026-11-26 10:00');
    expect(isDateTimeDisabled('2026-11-26 10:00', server)).toBe(false);
  });
});