import React, { useMemo, useState } from 'react';
import { Drawer, Select, Textarea, DatePicker, Upload, Button, Tag } from 'tdesign-react';
import type { FollowDraft, FollowImage, FollowType, ClientLeadDetail } from '../types';
import { countChars, isEffectiveFollowUp } from '../utils/text';
import { isDateDisabled, disabledTimeFor, isDateTimeDisabled } from '../utils/leadTime';

const TYPE_OPTIONS = [
  { label: '电话', value: 'phone' },
  { label: '到访', value: 'visit' },
  { label: '微信', value: 'wechat' },
  { label: '邮件', value: 'email' },
  { label: '面谈', value: 'meeting' },
];

const RESULT_OPTIONS = [
  { label: '有意向', value: '有意向' },
  { label: '已发送资料', value: '已发送资料' },
  { label: '已参观', value: '已参观' },
  { label: '已报价', value: '已报价' },
  { label: '推进中', value: '推进中' },
  { label: '暂无意向', value: '暂无意向' },
];

interface Props {
  lead: ClientLeadDetail;
  visible: boolean;
  onClose: () => void;
  onSubmit: (draft: FollowDraft, effective: boolean) => void;

  // —— 下列为可选注入，仅用于组件测试 / 截图的可控渲染 ——
  initialContent?: string;
  initialOccurredAt?: string;
  onOccurredReject?: () => void;
  initialImages?: FollowImage[];
}

function toImageList(fileList: any[]): FollowImage[] {
  return (fileList || []).slice(0, 9).map((f, i) => ({
    id: 'up-' + i + '-' + (f.name || i),
    name: f.name || `图片${i + 1}`,
    thumb: f.url || '',
  }));
}

/**
 * 写跟进抽屉：类型、发生时间（下界 = server_time 前 48 小时，严格早于才禁）、
 * 内容（实时字数，少于 10 字提示「不计入有效跟进，不会重置回收计时」但**不阻止提交**）、
 * 结果标签、下次跟进时间、上传图片（最多 9 张）。
 */
export function FollowDrawer({
  lead,
  visible,
  onClose,
  onSubmit,
  initialContent,
  initialOccurredAt,
  onOccurredReject,
  initialImages,
}: Props) {
  const [type, setType] = useState<FollowType>('phone');
  const [occurredAt, setOccurredAt] = useState<string>(initialOccurredAt ?? lead.serverTime);
  const [content, setContent] = useState(initialContent ?? '');
  const [resultTag, setResultTag] = useState<string | undefined>();
  const [nextAt, setNextAt] = useState<string | undefined>();
  const [images, setImages] = useState<FollowImage[]>(initialImages ?? []);

  const chars = countChars(content);
  const effective = isEffectiveFollowUp(content);

  const disableDate = useMemo(
    () => (date: any) => isDateDisabled(date, lead.serverTime),
    [lead.serverTime],
  );
  const disableTime = useMemo(
    () => (date: Date) => disabledTimeFor(date, lead.serverTime),
    [lead.serverTime],
  );

  const handleOccurredChange = (v: any, ctx: any) => {
    const next = (ctx?.dayjsValue?.format('YYYY-MM-DD HH:mm')) ?? String(v);
    // 二次兜底：面板禁用已足够，这里再拦一次，保证任何路径都选不到 48 小时之前
    if (isDateTimeDisabled(next, lead.serverTime)) {
      onOccurredReject?.();
      return;
    }
    setOccurredAt(next);
  };

  const handleSubmit = () => {
    // 关键口径：短内容也允许提交，只是不计入有效跟进、不重置回收计时
    onSubmit(
      { type, occurredAt, content, resultTag, nextAt, images },
      effective,
    );
    setContent('');
    setImages([]);
    setResultTag(undefined);
    setNextAt(undefined);
  };

  return (
    <Drawer
      visible={visible}
      header="写跟进"
      size="488px"
      onClose={onClose}
      footer={
        <div className="drawer-footer">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button theme="primary" onClick={handleSubmit}>保存跟进</Button>
        </div>
      }
    >
      <div className="follow-form" data-testid="follow-drawer">
        <div className="ff-item">
          <label className="ff-label">跟进类型</label>
          <Select value={type} options={TYPE_OPTIONS} onChange={v => setType(v as FollowType)} />
        </div>

        <div className="ff-item">
          <label className="ff-label">发生时间</label>
          <DatePicker
            value={occurredAt}
            enableTimePicker
            format="YYYY-MM-DD HH:mm"
            valueType="YYYY-MM-DD HH:mm"
            disableDate={disableDate}
            disableTime={disableTime}
            onChange={handleOccurredChange}
            inputProps={{ 'aria-label': '发生时间输入' } as any}
            style={{ width: '100%' }}
          />
          <div className="ff-help">最早只能补录 48 小时前的时间（48 小时整仍可选）</div>
        </div>

        <div className="ff-item">
          <label className="ff-label">跟进内容</label>
          <Textarea
            value={content}
            aria-label="跟进内容输入"
            maxlength={500}
            autosize={{ minRows: 4, maxRows: 8 }}
            onChange={v => setContent(v)}
          />
          <div className={`ff-counter${effective ? '' : ' ff-counter-warn'}`} data-testid="char-counter">
            当前 {chars} 字
          </div>
          {!effective ? (
            <div className="ff-hint" data-testid="ineffective-hint" role="status">
              当前 {chars} 字：不计入有效跟进，不会重置回收计时
            </div>
          ) : (
            <div className="ff-hint ff-hint-ok" data-testid="effective-hint" role="status">
              将重置回收计时
            </div>
          )}
        </div>

        <div className="ff-item">
          <label className="ff-label">结果标签</label>
          <div className="ff-tags">
            {RESULT_OPTIONS.map(opt => (
              <Tag
                key={opt.value}
                className={`ff-tag${resultTag === opt.value ? ' ff-tag-on' : ''}`}
                theme={resultTag === opt.value ? 'primary' : 'default'}
                variant={resultTag === opt.value ? 'dark' : 'light'}
                onClick={() => setResultTag(resultTag === opt.value ? undefined : opt.value)}
              >
                {opt.label}
              </Tag>
            ))}
          </div>
        </div>

        <div className="ff-item">
          <label className="ff-label">下次跟进时间</label>
          <DatePicker
            value={nextAt}
            enableTimePicker
            format="YYYY-MM-DD HH:mm"
            valueType="YYYY-MM-DD HH:mm"
            disableDate={(date: any) => new Date(date).getTime() < new Date(lead.serverTime).getTime()}
            onChange={(v, ctx) => setNextAt(String(ctx?.dayjsValue?.format('YYYY-MM-DD HH:mm') ?? v))}
            inputProps={{ 'aria-label': '下次跟进时间输入' } as any}
            style={{ width: '100%' }}
          />
        </div>

        <div className="ff-item">
          <label className="ff-label">上传图片（最多 9 张）</label>
          <Upload
            theme="custom"
            multiple
            max={9}
            accept="image/*"
            onChange={(files: any[]) => setImages(toImageList(files))}
          >
            <Button variant="outline">点击上传图片</Button>
          </Upload>
          <div className="ff-help">已选 {images.length} / 9 张</div>
          {images.length > 0 && (
            <div className="tl-thumbs">
              {images.map(img => (
                <img key={img.id} className="tl-thumb" src={img.thumb} alt={img.name} title={img.name} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
}