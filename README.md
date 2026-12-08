# 线索详情页 · 阶段进度条 / 跟进时间线 / 写跟进抽屉

会员空间平台业务员工作台的线索详情页（订单 #2373）。React 18 + TypeScript + TDesign React，
Vitest + Testing Library 组件测试，Playwright 真实渲染截图。数据全部虚构。

## 运行

```bash
npm install        # 或使用依赖共享池链接后的 node_modules
npm run dev        # 本地预览，默认端口 5191
npm test           # vitest run，17 个用例
npm run build      # tsc --noEmit && vite build
```

演示入口用查询参数切换状态：

| 参数 | 作用 |
| --- | --- |
| `?lead=L-2026-0112` | 切到公海线索（脱敏 + 领取） |
| `?tab=visits|quotes|owner-log` | 切到参观记录 / 报价与合同 / 归属日志 |
| `?drawer=1` | 打开写跟进抽屉 |
| `?stage=4` | 首帧触发第 4 阶段的 stage-check 弹层 |

## 目录

```
src/pages/sales/leads/detail/index.tsx   页面容器：顶部信息、阶段条、四个 Tab、抽屉
src/components/StageBar.tsx              6 阶段横向进度条 + 缺失前置条件浮层
src/components/Timeline.tsx              跟进时间线（倒序、类型图标、图片缩略、作废置灰）
src/components/FollowDrawer.tsx          写跟进抽屉（类型/发生时间/内容/结果/下次时间/图片）
src/components/LeadHeader.tsx            企业名、负责人、报备时间、距回收天数、当前阶段停留
src/components/PublicPoolView.tsx        公海视图（脱敏信息 + 领取）
src/components/tabs/                     参观记录 / 报价与合同 / 归属日志
src/utils/mask.ts                        手机号脱敏（数据映射层）
src/utils/text.ts                        字数统计与 10 字有效跟进判定
src/utils/leadTime.ts                    发生时间 48 小时下界（server_time 口径）
src/mocks/leadDetail.ts                  3 条线索 / 6 阶段 / 14 条跟进（含 8 张图、2 条作废）
src/__tests__/                           AC1-AC4 组件测试
docs/checks/ac-evidence.log              AC 机器可读证据日志
docs/test-log.txt                        vitest 原始输出
docs/screens/                            7 张真实渲染截图
evidence/                                同 7 张截图（交付证据目录）
```

## 关键口径

- 内容按 `trim` 后字符数判定，**严格小于 10** 才提示「不计入有效跟进，不会重置回收计时」，提示不阻止保存。
- 发生时间下界 = `server_time - 48h`，**严格早于**才禁用；48 小时整可选。日期用 `disableDate` 整日禁、当天用 `disableTime` 按时分秒禁，`onChange` 再兜底校验一次。
- 未到达阶段点击调用 `GET /api/sales/leads/{id}/stage-check?target_seq=N`，返回缺失前置条件并在浮层列出。
- 公海线索在数据映射层调用 `maskPhone`，渲染层只拿到 `****5678`，页面上只有「领取」。

## 截图

`docs/screens/` 下 7 张：tab-timeline、tab-visits、tab-quotes、tab-owner-log、follow-drawer、stage-check、public-pool。
截图由 Playwright 加载 `vite build` 产物真实渲染，viewport 1280x900，deviceScaleFactor 2。