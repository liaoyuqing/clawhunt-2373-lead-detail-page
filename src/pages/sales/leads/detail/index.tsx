import React, { useMemo, useState } from 'react';
import { Tabs, Button, MessagePlugin } from 'tdesign-react';

const TabPanel = Tabs.TabPanel;
import type { FollowDraft, ClientLeadDetail } from '../../../../types';
import { isPublicPool } from '../../../../utils/mask';
import { LeadHeader } from '../../../../components/LeadHeader';
import { StageBar, type StagePopoverState } from '../../../../components/StageBar';
import { Timeline } from '../../../../components/Timeline';
import { FollowDrawer } from '../../../../components/FollowDrawer';
import { VisitsTab } from '../../../../components/tabs/VisitsTab';
import { QuotesTab } from '../../../../components/tabs/QuotesTab';
import { OwnerLogTab } from '../../../../components/tabs/OwnerLogTab';
import { PublicPoolView } from '../../../../components/PublicPoolView';
import { mockStageCheck } from '../../../../mocks/leadDetail';

interface LeadDetailPageProps {
  lead: ClientLeadDetail;
  /** 初次渲染的默认 Tab（截图与测试可注入） */
  initialTab?: string;
  /** 初次渲染即打开写跟进抽屉（截图用） */
  initialDrawerOpen?: boolean;
  /** 初次渲染即查询某阶段（截图用） */
  initialStageCheck?: number;
}

function stageLabel(lead: ClientLeadDetail): string {
  const s = lead.stages.find(st => st.seq === lead.currentStageSeq);
  return s ? s.label : '—';
}

export default function LeadDetailPage({
  lead: initialLead,
  initialTab = 'timeline',
  initialDrawerOpen = false,
  initialStageCheck,
}: LeadDetailPageProps) {
  const [lead, setLead] = useState<ClientLeadDetail>(initialLead);
  const [tab, setTab] = useState(initialTab);
  const [drawerOpen, setDrawerOpen] = useState(initialDrawerOpen);
  const [popover, setPopover] = useState<StagePopoverState | null>(null);

  const pub = isPublicPool(lead);

  const runStageCheck = async (targetSeq: number) => {
    setPopover({ seq: targetSeq, loading: true, missing: [] });
    try {
      const res = await mockStageCheck(lead.id, targetSeq);
      setPopover({ seq: targetSeq, loading: false, missing: res.missing });
    } catch {
      setPopover({ seq: targetSeq, loading: false, missing: [], error: 'query_failed' });
    }
  };

  // 截图/测试注入：首帧直接触发一次 stage-check
  React.useEffect(() => {
    if (initialStageCheck) void runStageCheck(initialStageCheck);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddFollow = (draft: FollowDraft, effective: boolean) => {
    const newRec = {
      id: 'f-' + Date.now(),
      type: draft.type,
      occurredAt: draft.occurredAt,
      content: draft.content,
      resultTag: draft.resultTag,
      images: draft.images,
      voided: false,
    };
    setLead(prev => ({ ...prev, follows: [newRec, ...prev.follows] }));
    setDrawerOpen(false);
    setTab('timeline');
    if (effective) {
      MessagePlugin.success('跟进已保存，将重置回收计时');
    } else {
      // 短内容允许保存，只是不计入有效
      MessagePlugin.info('内容少于 10 字：已记录，但不计入有效跟进，不会重置回收计时');
    }
  };

  const handleClaim = async (_id: string) => ({ ok: true });

  if (pub) {
    return (
      <div className="page" data-testid="lead-detail-page" data-lead-status="public_pool">
        <PublicPoolView lead={lead} onClaim={handleClaim} />
      </div>
    );
  }

  return (
    <div className="page" data-testid="lead-detail-page" data-lead-status="normal">
      <LeadHeader lead={lead} currentStageLabel={stageLabel(lead)} />

      <section className="stage-section">
        <div className="section-title">阶段进度</div>
        <StageBar
          stages={lead.stages}
          currentSeq={lead.currentStageSeq}
          popover={popover}
          onReachedClick={() => {
            setTab('timeline');
            setPopover(null);
          }}
          onFutureClick={stage => {
            void runStageCheck(stage.seq);
          }}
        />
      </section>

      <div className="body-row">
        <div className="tabs-wrap">
          <div className="tabs-head">
            <span className="section-title">跟进主体</span>
            <Button theme="primary" onClick={() => setDrawerOpen(true)} data-testid="open-drawer">
              写跟进
            </Button>
          </div>
          <Tabs value={tab} onChange={v => setTab(String(v))}>
            <TabPanel value="timeline" label={`跟进时间线 (${lead.follows.length})`}>
              <Timeline records={lead.follows} />
            </TabPanel>
            <TabPanel value="visits" label={`参观记录 (${lead.visits.length})`}>
              <VisitsTab visits={lead.visits} onOpenCalendar={() => {}} />
            </TabPanel>
            <TabPanel value="quotes" label={`报价与合同 (${lead.quotes.length})`}>
              <QuotesTab quotes={lead.quotes} onOpenQuote={() => {}} onOpenContract={() => {}} />
            </TabPanel>
            <TabPanel value="owner-log" label="归属日志">
              <OwnerLogTab logs={lead.ownerLogs} />
            </TabPanel>
          </Tabs>
        </div>
      </div>

      <FollowDrawer
        lead={lead}
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleAddFollow}
      />
    </div>
  );
}