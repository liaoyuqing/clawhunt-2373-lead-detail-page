import React from 'react';
import type { StageDef, MissingCondition } from '../types';

export interface StagePopoverState {
  seq: number;
  loading: boolean;
  error?: string;
  missing: MissingCondition[];
}

interface Props {
  stages: StageDef[];
  currentSeq: number;
  /** 已完成阶段点击：滚动到时间线对应记录 */
  onReachedClick: (stage: StageDef) => void;
  /** 未到达阶段点击：调用 stage-check 并弹出 Popover */
  onFutureClick: (stage: StageDef) => void;
  popover: StagePopoverState | null;
}

/**
 * 横向阶段进度条：6 个阶段，已完成显示进入时间；
 * 未到达阶段可点击并触发 stage-check，在本段上方 Popover 列出缺失前置条件。
 */
export function StageBar({ stages, currentSeq, onReachedClick, onFutureClick, popover }: Props) {
  return (
    <div className="stage-bar" data-testid="stage-bar">
      {stages.map((stage, idx) => {
        const state = stage.reached
          ? stage.seq === currentSeq
            ? 'current'
            : 'done'
          : 'future';
        const isFuture = state === 'future';
        const active = !!popover && popover.seq === stage.seq;

        return (
          <React.Fragment key={stage.key}>
            <div className="stage-node-wrap">
              {/* Popover：仅当该段处于查询态时渲染，列出缺失前置条件 */}
              {active && popover && (
                <div
                  className="stage-popover"
                  role="dialog"
                  aria-label={`阶段 ${stage.seq} ${stage.label} 前置条件`}
                  data-testid={`stage-popover-${stage.seq}`}
                >
                  {popover.loading ? (
                    <div className="stage-popover-loading">正在查询前置条件…</div>
                  ) : popover.error ? (
                    <div className="stage-popover-error">条件查询失败，请重试</div>
                  ) : popover.missing.length === 0 ? (
                    <div className="stage-popover-ok">已满足，可推进</div>
                  ) : (
                    <>
                      <div className="stage-popover-title">尚未满足以下前置条件：</div>
                      <ul className="stage-popover-list">
                        {popover.missing.slice(0, 6).map(m => (
                          <li key={m.key}>{m.label}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <div className="stage-popover-arrow" />
                </div>
              )}

              <div
                role="button"
                tabIndex={0}
                aria-label={`阶段 ${stage.seq} ${stage.label}`}
                aria-expanded={active}
                data-stage-seq={stage.seq}
                data-stage-state={state}
                className={`stage-node stage-${state}`}
                onClick={() => (isFuture ? onFutureClick(stage) : onReachedClick(stage))}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isFuture) onFutureClick(stage);
                    else onReachedClick(stage);
                  }
                }}
              >
                <div className="stage-circle">{state === 'done' ? '✓' : stage.seq}</div>
                <div className="stage-label">{stage.label}</div>
                <div className="stage-time">
                  {stage.enteredAt ? stage.enteredAt.slice(5, 16).replace('T', ' ') : isFuture ? '未到达' : ''}
                </div>
              </div>
            </div>
            {idx < stages.length - 1 && <div className={`stage-connector${stage.reached ? ' connector-done' : ''}`} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}
