import React from 'react';
import LeadDetailPage from './pages/sales/leads/detail/index';
import { DEFAULT_LEAD_ID, fetchLeadDetail } from './mocks/leadDetail';

/** 演示入口：通过查询参数切换线索 / Tab / 抽屉 / 阶段查询，供截图与人工浏览。 */
export default function App() {
  const params = new URLSearchParams(window.location.search);
  const leadId = params.get('lead') || DEFAULT_LEAD_ID;
  // 走「服务端」取数：返回值里号码已脱敏，客户端拿不到原始号码
  const lead = fetchLeadDetail(leadId) || fetchLeadDetail(DEFAULT_LEAD_ID)!;
  const initialTab = params.get('tab') || 'timeline';
  const initialDrawerOpen = params.get('drawer') === '1';
  const stageParam = params.get('stage');
  const initialStageCheck = stageParam ? Number(stageParam) : undefined;

  return (
    <div className="app-shell">
      <nav className="app-nav">会员空间平台 / 业务员工作台 / 线索详情</nav>
      <main className="app-main">
        <LeadDetailPage
          lead={lead}
          initialTab={initialTab}
          initialDrawerOpen={initialDrawerOpen}
          initialStageCheck={initialStageCheck}
        />
      </main>
    </div>
  );
}