import type { FollowRecord, FollowImage } from '../types';

/** 生成纯色 dataURL 缩略图，避免依赖二进制资源（8 张图均为纯色色块，非真实照片）。 */
function swatch(color: string, label: string): FollowImage {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' fill='${color}'/><text x='48' y='54' font-size='13' fill='#ffffff' text-anchor='middle' font-family='sans-serif'>${label}</text></svg>`;
  return { id: 'img-' + label, name: label + '.svg', thumb: 'data:image/svg+xml;utf8,' + encodeURIComponent(svg) };
}

/** 14 条跟进（含 8 张图、2 条作废、2 条 system）。 */
export function buildFollows(): FollowRecord[] {
  return [
    { id: 'f01', type: 'system', occurredAt: '2026-11-10T09:12:00+08:00', content: '线索由公海领取，归属变更为「陈嘉禾」', images: [], system: true },
    { id: 'f02', type: 'phone', occurredAt: '2026-11-10T11:20:00+08:00', content: '首次电话沟通，确认对方为园区运营负责人，有扩租意向', resultTag: '有意向', images: [] },
    { id: 'f03', type: 'wechat', occurredAt: '2026-11-11T16:40:00+08:00', content: '加微信，发送会员空间介绍资料与场地平面图', resultTag: '已发送资料', images: [swatch('#5b8def', '平面图')] },
    { id: 'f04', type: 'visit', occurredAt: '2026-11-18T10:05:00+08:00', content: '客户到访参观 A 座 12 层与共享会议区，重点看采光与工位数', resultTag: '已参观', images: [swatch('#46b98a', '现场1'), swatch('#e6a23c', '现场2')] },
    { id: 'f05', type: 'meeting', occurredAt: '2026-11-19T15:00:00+08:00', content: '需求评审会：确认 60 个工位 + 2 间独立办公室，预算区间已明确', resultTag: '需求确认', images: [swatch('#eb6f92', '会议白板')] },
    { id: 'f06', type: 'phone', occurredAt: '2026-11-20T09:30:00+08:00', content: '短', resultTag: '未接通', images: [], voided: true, voidReason: '内容不足 10 字且未接通，判定为无效跟进，已作废' },
    { id: 'f07', type: 'email', occurredAt: '2026-11-20T18:10:00+08:00', content: '邮件发送正式报价单 PDF 与合同模板，请对方走内部审批', resultTag: '已报价', images: [swatch('#3b7dd8', '报价单')] },
    { id: 'f08', type: 'wechat', occurredAt: '2026-11-21T10:15:00+08:00', content: '客户反馈报价偏高，希望增加免租期，已记录待谈', resultTag: '待议价', images: [] },
    { id: 'f09', type: 'phone', occurredAt: '2026-11-22T14:20:00+08:00', content: '二次电话：对方内部已同意方案，进入法务审核阶段', resultTag: '推进中', images: [swatch('#d4820f', '审批截图')] },
    { id: 'f10', type: 'meeting', occurredAt: '2026-11-23T11:00:00+08:00', content: '线下面谈免租期与付款节奏，达成 1 个月免租 + 押二付三', resultTag: '条件确认', images: [swatch('#2f9e6e', '会谈纪要')] },
    { id: 'f11', type: 'system', occurredAt: '2026-11-23T11:05:00+08:00', content: '阶段由「参观」推进至「合同」，操作人：陈嘉禾', images: [], system: true },
    { id: 'f12', type: 'email', occurredAt: '2026-11-24T09:40:00+08:00', content: '发送合同终稿，等待对方盖章回传', resultTag: '合同待签', images: [swatch('#6d5bd0', '合同终稿')] },
    { id: 'f13', type: 'phone', occurredAt: '2026-11-24T10:10:00+08:00', content: '无', resultTag: '误拨', images: [], voided: true, voidReason: '误拨空号，非有效沟通，已作废' },
    { id: 'f14', type: 'wechat', occurredAt: '2026-11-25T17:30:00+08:00', content: '对方确认本周五前完成盖章，请提前准备入驻物料', resultTag: '待签约', images: [] },
  ];
}
