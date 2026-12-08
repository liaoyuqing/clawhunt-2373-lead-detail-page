import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Drawer, Select, Textarea, DatePicker, Upload, Button, Tag } from 'tdesign-react';
import type { FollowDraft, FollowImage, FollowType, ClientLeadDetail } from '../types';
import { countChars, isEffectiveFollowUp } from '../utils/text';
import { guardImageFiles, IMAGE_ONLY_HINT } from '../utils/image-guard';
import {
  isDateDisabled,
  disabledTimeFor,
  isDateTimeDisabled,
  nextFollowDefault,
  isNextFollowTooEarly,
  nextDateDisabled,
  nextDisabledTimeFor,
} from '../utils/leadTime';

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

/** 图片上限：需求规定最多 9 张。 */
const MAX_IMAGES = 9;

interface Props {
  lead: ClientLeadDetail;
  visible: boolean;
  onClose: () => void;
  onSubmit: (draft: FollowDraft, effective: boolean) => void;

  // —— 下列为可选注入，仅用于组件测试 / 截图的可控渲染 ——
  initialContent?: string;
  initialOccurredAt?: string;
  initialNextAt?: string;
  onOccurredReject?: () => void;
  initialImages?: FollowImage[];
}

interface IncomingImage {
  name: string;
  thumb: string;
}

/** 合并「已选 + 本次选择」，按文件名去重，最多保留 9 张；返回是否发生超限。 */
export function mergeImages(
  current: FollowImage[],
  incoming: IncomingImage[],
): { images: FollowImage[]; overflow: boolean } {
  const byName = new Map<string, IncomingImage>();
  [...current.map(i => ({ name: i.name, thumb: i.thumb })), ...incoming].forEach(item => {
    if (!byName.has(item.name)) byName.set(item.name, item);
  });
  const merged = Array.from(byName.values());
  const overflow = merged.length > MAX_IMAGES;
  return {
    images: merged.slice(0, MAX_IMAGES).map(item => ({
      id: 'up-' + item.name,
      name: item.name,
      thumb: item.thumb,
    })),
    overflow,
  };
}

/**
 * 写跟进抽屉：跟进方式、发生时间（下界 = server_time 前 48 小时，严格早于才禁）、
 * 内容（实时字数，少于 10 字提示「不计入有效跟进，不会重置回收计时」但**不阻止提交**）、
 * 结果标签、下次跟进时间（默认 server_time + 24h、不得更早）、图片（最多 9 张、可删）。
 */
export function FollowDrawer({
  lead,
  visible,
  onClose,
  onSubmit,
  initialContent,
  initialOccurredAt,
  initialNextAt,
  onOccurredReject,
  initialImages,
}: Props) {
  const [type, setType] = useState<FollowType>('phone');
  const [occurredAt, setOccurredAt] = useState<string>(initialOccurredAt ?? lead.serverTime);
  const [content, setContent] = useState(initialContent ?? '');
  const [resultTag, setResultTag] = useState<string | undefined>();
  const [nextAt, setNextAt] = useState<string>(initialNextAt ?? nextFollowDefault(lead.serverTime));
  const [images, setImages] = useState<FollowImage[]>(initialImages ?? []);
  const [imageOverflow, setImageOverflow] = useState(false);
  const [imageReject, setImageReject] = useState<string | null>(null);
  const [nextReject, setNextReject] = useState<string | null>(null);

  // 预览地址只在内存里，逐张删除或抽屉卸载时释放，避免泄漏
  const urlsRef = useRef<Set<string>>(new Set());
  useEffect(
    () => () => {
      urlsRef.current.forEach(url => URL.revokeObjectURL(url));
      urlsRef.current.clear();
    },
    [],
  );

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
  const nextDisableDate = useMemo(
    () => (date: any) => nextDateDisabled(date, lead.serverTime),
    [lead.serverTime],
  );
  const nextDisableTime = useMemo(
    () => (date: Date) => nextDisabledTimeFor(date, lead.serverTime),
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

  const handleNextChange = (v: any, ctx: any) => {
    const next = (ctx?.dayjsValue?.format('YYYY-MM-DD HH:mm')) ?? String(v);
    if (isNextFollowTooEarly(next, lead.serverTime)) {
      setNextReject('下次跟进时间不能早于当前时间（' + lead.serverTime + '）');
      return;
    }
    setNextReject(null);
    setNextAt(next);
  };

  const handleSelect = async (files: any[]) => {
    const list: File[] = (files || []) as File[];
    // 只认文件头的 PNG/JPEG/WebP，SVG（可带脚本）、GIF、HTML 等一律拒绝
    const { accepted, rejected } = await guardImageFiles(list);
    setImageReject(
      rejected.length === 0
        ? null
        : IMAGE_ONLY_HINT + '（已拒绝 ' + rejected.length + ' 张：' + rejected.join('、') + '）',
    );
    if (accepted.length === 0) return;
    const incoming: IncomingImage[] = accepted.map(file => {
      const url = URL.createObjectURL(file);
      urlsRef.current.add(url);
      return { name: file.name, thumb: url };
    });
    const next = mergeImages(images, incoming);
    const keep = new Set(next.images.map(img => img.thumb));
    urlsRef.current.forEach(url => {
      if (!keep.has(url)) {
        URL.revokeObjectURL(url);
        urlsRef.current.delete(url);
      }
    });
    setImages(next.images);
    setImageOverflow(next.overflow);
  };

  const removeImage = (id: string) => {
    const removed = images.find(img => img.id === id);
    if (removed && urlsRef.current.has(removed.thumb)) {
      URL.revokeObjectURL(removed.thumb);
      urlsRef.current.delete(removed.thumb);
    }
    const left = images.filter(img => img.id !== id);
    setImages(left);
    if (left.length <= MAX_IMAGES) setImageOverflow(false);
  };

  const handleSubmit = () => {
    // 下次跟进时间再兜底一次：早于 server_time 直接拦截，不进入提交回调
    if (isNextFollowTooEarly(nextAt, lead.serverTime)) {
      setNextReject('下次跟进时间不能早于当前时间（' + lead.serverTime + '）');
      return;
    }
    // 关键口径：短内容也允许提交，只是不计入有效跟进、不重置回收计时
    onSubmit(
      { type, occurredAt, content, resultTag, nextFollowTime: nextAt, images },
      effective,
    );
    setContent('');
    setImages([]);
    setImageOverflow(false);
    setResultTag(undefined);
    setNextAt(nextFollowDefault(lead.serverTime));
    setNextReject(null);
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
          <label className="ff-label">跟进方式</label>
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

        <div className="ff-item" data-testid="next-follow-picker">
          <label className="ff-label">下次跟进时间</label>
          <DatePicker
            value={nextAt}
            enableTimePicker
            format="YYYY-MM-DD HH:mm"
            valueType="YYYY-MM-DD HH:mm"
            disableDate={nextDisableDate}
            disableTime={nextDisableTime}
            onChange={handleNextChange}
            inputProps={{ 'aria-label': '下次跟进时间输入' } as any}
            style={{ width: '100%' }}
          />
          <div className="ff-help">默认 24 小时后；早于当前时间会置灰并在提交时拦截</div>
          {nextReject && (
            <div className="ff-hint" data-testid="next-reject-hint" role="status">{nextReject}</div>
          )}
        </div>

        <div className="ff-item" data-testid="follow-upload">
          <label className="ff-label">图片上传（最多 9 张）</label>
          <Upload
            multiple
            max={MAX_IMAGES}
            accept="image/png,image/jpeg,image/webp"
            autoUpload={false}
            requestMethod={() => Promise.resolve({ status: 'success' as const, response: {} })}
            onSelectChange={handleSelect}
          >
            <Button variant="outline">点击上传图片</Button>
          </Upload>
          <div className="ff-help">已选 {images.length} / {MAX_IMAGES} 张</div>
          <div className="ff-help">仅支持 PNG / JPEG / WebP，文件类型按文件头校验</div>
          {imageReject && (
            <div className="ff-hint" data-testid="image-reject-hint" role="status">{imageReject}</div>
          )}
          {imageOverflow && (
            <div className="ff-hint" data-testid="image-overflow-hint" role="status">
              最多上传 {MAX_IMAGES} 张图片，已选 {images.length} 张
            </div>
          )}
          {images.length > 0 && (
            <div className="ff-thumbs">
              {images.map(img => (
                <div className="ff-thumb-item" key={img.id}>
                  <img className="tl-thumb" data-testid="ff-thumb" src={img.thumb} alt={img.name} title={img.name} />
                  <button
                    type="button"
                    className="ff-thumb-rm"
                    aria-label={`删除 ${img.name}`}
                    data-testid={`rm-image-${img.id}`}
                    onClick={() => removeImage(img.id)}
                  >
                    删除
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
}
