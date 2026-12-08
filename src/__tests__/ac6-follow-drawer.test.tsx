import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FollowDrawer } from '../components/FollowDrawer';
import { fetchLeadDetail, DEFAULT_LEAD_ID } from '../mocks/leadDetail';
import { pngFile } from '../test/imageFixtures';

const lead = fetchLeadDetail(DEFAULT_LEAD_ID)!;
const SERVER = lead.serverTime; // 2026-11-26T10:00:00+08:00

function makeFiles(n: number, prefix = 'p') {
  return Array.from({ length: n }, (_, i) => pngFile(`${prefix}${i}.png`));
}

function fileInput(container: HTMLElement): HTMLInputElement {
  const upload = screen.getByTestId('follow-upload');
  const input = upload.querySelector('input[type="file"]') as HTMLInputElement;
  expect(input).toBeTruthy();
  return input;
}

describe('AC6 抽屉完整字段：下次跟进时间与图片上传（最多 9 张）', () => {
  it('一次选择 10 张只接收 9 张，并提示「最多上传 9 张图片，已选 9 张」', async () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={onSubmit} />,
    );
    fireEvent.change(fileInput(container), { target: { files: makeFiles(10) } });
    await waitFor(() => expect(screen.getAllByTestId('ff-thumb')).toHaveLength(9));
    const hint = screen.getByTestId('image-overflow-hint');
    expect(hint.textContent).toContain('最多上传 9 张图片，已选 9 张');
    expect(screen.getByText('已选 9 / 9 张')).toBeTruthy();
  });

  it('删到 8 张后提示消失，并可继续加回 9 张', async () => {
    const { container } = render(
      <FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={vi.fn()} />,
    );
    fireEvent.change(fileInput(container), { target: { files: makeFiles(10) } });
    await waitFor(() => expect(screen.getAllByTestId('ff-thumb')).toHaveLength(9));
    fireEvent.click(screen.getByTestId('rm-image-up-p0.png'));
    await waitFor(() => expect(screen.getAllByTestId('ff-thumb')).toHaveLength(8));
    expect(screen.queryByTestId('image-overflow-hint')).toBeNull();
    fireEvent.change(fileInput(container), { target: { files: makeFiles(1, 'q') } });
    await waitFor(() => expect(screen.getAllByTestId('ff-thumb')).toHaveLength(9));
    expect(screen.queryByTestId('image-overflow-hint')).toBeNull();
  });

  it('下次跟进时间默认 server_time + 24h，早于 server_time 时提交被拦截并给出说明', async () => {
    const first = render(
      <FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={vi.fn()} />,
    );
    const input = screen.getByTestId('next-follow-picker').querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('2026-11-27 10:00');
    first.unmount();

    const onSubmit = vi.fn();
    render(
      <FollowDrawer
        lead={lead}
        visible
        onClose={() => {}}
        onSubmit={onSubmit}
        initialContent={'已电话沟通，客户表示下周到访'}
        initialNextAt={'2026-11-25 10:00'}
      />,
    );
    await userEvent.click(screen.getByText('保存跟进'));
    expect(onSubmit).not.toHaveBeenCalled();
    const hint = screen.getByTestId('next-reject-hint');
    expect(hint.textContent).toContain('下次跟进时间不能早于当前时间');
    expect(hint.textContent).toContain(SERVER);
  });
});
