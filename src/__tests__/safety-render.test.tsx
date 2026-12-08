import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Timeline } from '../components/Timeline';
import { fetchLeadDetail } from '../mocks/leadDetail';
import type { FollowRecord } from '../types';

const PAYLOAD = '<img src=x onerror=alert(1)>';

const injected: FollowRecord = {
  id: 'x1',
  type: 'phone',
  occurredAt: '2026-11-25T10:00:00+08:00',
  content: PAYLOAD,
  images: [],
};

describe('安全回归：跟进内容按纯文本渲染 + 号码在服务端脱敏', () => {
  it('跟进内容中的 HTML 标签原样显示为文本，DOM 里不产生 img 元素', () => {
    const { container } = render(<Timeline records={[injected]} />);
    const item = screen.getByTestId('tl-x1');
    // 文本节点渲染：payload 一字不差地出现在可视文本里
    expect(item.querySelector('.tl-content')!.textContent).toBe(PAYLOAD);
    // 没有被解析成元素：整棵树里既没有 img，也没有事件属性
    expect(container.querySelector('img')).toBeNull();
    expect(item.innerHTML).not.toContain('<img');
  });

  it('fetchLeadDetail 返回值序列化后不含 11 位连续数字，也没有 phoneRaw 字段', () => {
    const client = fetchLeadDetail('L-2026-0112')!;
    expect(client.phoneMasked).toBe('****5678');
    expect(Object.prototype.hasOwnProperty.call(client, 'phoneRaw')).toBe(false);
    const json = JSON.stringify(client);
    expect(json).not.toContain('13700005678');
    expect(/\d{11}/.test(json)).toBe(false);
  });
});
