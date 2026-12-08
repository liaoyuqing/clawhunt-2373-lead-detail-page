import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FollowDrawer } from '../components/FollowDrawer';
import { fetchLeadDetail, DEFAULT_LEAD_ID } from '../mocks/leadDetail';

const lead = fetchLeadDetail(DEFAULT_LEAD_ID)!;

function setup(onSubmit = vi.fn()) {
  const utils = render(
    <FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={onSubmit} />,
  );
  const textarea = utils.getByLabelText('跟进内容输入') as HTMLTextAreaElement;
  const submit = utils.getByRole('button', { name: '保存跟进' }) as HTMLButtonElement;
  return { ...utils, textarea, submit, onSubmit };
}

describe('AC1 跟进内容少于 10 字时抽屉内显示「不计入有效跟进」提示', () => {
  it('4 字时出现提示，且保存按钮仍可用（不阻止提交）', async () => {
    const user = userEvent.setup();
    const { textarea, submit } = setup();
    await user.type(textarea, '电话沟通');
    expect(screen.getByTestId('ineffective-hint')).toHaveTextContent('不计入有效跟进');
    expect(submit).toBeEnabled();
  });

  it('边界：9 字仍提示，10 字提示消失（严格小于 10）', async () => {
    const user = userEvent.setup();
    const { textarea, submit } = setup();
    await user.type(textarea, '一二三四五六七八九'); // 9 字
    expect(screen.getByTestId('ineffective-hint')).toHaveTextContent('不计入有效跟进');
    expect(submit).toBeEnabled();

    await user.clear(textarea);
    await user.type(textarea, '一二三四五六七八九十'); // 10 字
    expect(screen.queryByTestId('ineffective-hint')).toBeNull();
    expect(screen.queryByText(/不计入有效跟进/)).toBeNull();
    expect(screen.getByTestId('effective-hint')).toHaveTextContent('将重置回收计时');
    expect(submit).toBeEnabled();
  });

  it('纯空格 trim 后为 0 字，仍显示提示', async () => {
    const user = userEvent.setup();
    const { textarea } = setup();
    await user.type(textarea, '    ');
    expect(screen.getByTestId('ineffective-hint')).toHaveTextContent('不计入有效跟进');
  });

  it('提交回调携带 effective 标记：4 字为 false、10 字为 true，两者都允许提交', async () => {
    const user = userEvent.setup();
    const { textarea, submit, onSubmit } = setup();
    await user.type(textarea, '电话沟通');
    await user.click(submit);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][1]).toBe(false);

    await user.clear(textarea);
    await user.type(textarea, '一二三四五六七八九十');
    await user.click(submit);
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onSubmit.mock.calls[1][1]).toBe(true);
  });
});