import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FollowDrawer } from '../components/FollowDrawer';
import { fetchLeadDetail, DEFAULT_LEAD_ID } from '../mocks/leadDetail';
import { sniffImageKind, guardImageFile } from '../utils/image-guard';
import { pngFile, svgFile, fakePngFile, gifFile } from '../test/imageFixtures';

const lead = fetchLeadDetail(DEFAULT_LEAD_ID)!;

function fileInput(): HTMLInputElement {
  const upload = screen.getByTestId('follow-upload');
  return upload.querySelector('input[type="file"]') as HTMLInputElement;
}

describe('AC7 图片类型校验：只按文件头放行 PNG/JPEG/WebP', () => {
  it('伪造的 image/svg+xml 与伪装成 PNG 的 HTML 都被拒绝，不生成预览', async () => {
    render(<FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={vi.fn()} />);
    fireEvent.change(fileInput(), { target: { files: [svgFile(), fakePngFile()] } });

    const hint = await screen.findByTestId('image-reject-hint');
    expect(hint.textContent).toContain('只支持 PNG/JPEG/WebP 图片');
    expect(hint.textContent).toContain('已拒绝 2 张');
    expect(screen.queryByTestId('ff-thumb')).toBeNull();
    expect(screen.getByText('已选 0 / 9 张')).toBeTruthy();

    // 单元级：同样的字节直接判类型
    expect(sniffImageKind(new Uint8Array([0x3c, 0x73, 0x76, 0x67]))).toBeNull();
    const svgResult = await guardImageFile(svgFile());
    expect(svgResult.ok).toBe(false);
  });

  it('PNG 文件头通过并生成缩略图，GIF 被拒', async () => {
    render(<FollowDrawer lead={lead} visible onClose={() => {}} onSubmit={vi.fn()} />);
    fireEvent.change(fileInput(), { target: { files: [pngFile('ok.png'), gifFile()] } });

    await waitFor(() => expect(screen.getAllByTestId('ff-thumb')).toHaveLength(1));
    expect(screen.getByText('已选 1 / 9 张')).toBeTruthy();
    const hint = await screen.findByTestId('image-reject-hint');
    expect(hint.textContent).toContain('已拒绝 1 张');
    expect(hint.textContent).toContain('anim.gif');

    const pngResult = await guardImageFile(pngFile('ok.png'));
    expect(pngResult).toMatchObject({ ok: true, kind: 'png' });
  });
});
