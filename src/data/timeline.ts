import type { TimelineEvent } from '../types';

const timelineEvents: TimelineEvent[] = [
  {
    id: 'evt-001',
    type: 'candidate_entered',
    title: '新候选人进入流程',
    description: '林雨晴 通过官网投递进入「数据分析师」岗位流程，AI 初筛匹配度 70%',
    timestamp: '2026-05-30 08:15',
  },
  {
    id: 'evt-002',
    type: 'offer_update',
    title: 'Offer 状态更新',
    description: '陈浩然的 Offer（后端开发工程师，月薪 32K）已发送，等待候选人确认',
    timestamp: '2026-05-29 14:00',
  },
  {
    id: 'evt-003',
    type: 'interview_scheduled',
    title: '面试已安排',
    description: '张明远 技术二面已安排，面试官：孙总（技术VP），时间：5月30日 14:00',
    timestamp: '2026-05-29 10:30',
  },
  {
    id: 'evt-004',
    type: 'ai_report',
    title: 'AI 评估报告生成',
    description: '冯宇航 的 AI 综合评估报告已生成，匹配度 86%，建议尽快推进面试流程',
    timestamp: '2026-05-29 09:00',
  },
  {
    id: 'evt-005',
    type: 'interview_scheduled',
    title: '面试已安排',
    description: '孙佳宁 负责人面已安排，面试官：王建国（产品总监），时间：5月31日 14:00',
    timestamp: '2026-05-28 16:00',
  },
  {
    id: 'evt-006',
    type: 'interview_scheduled',
    title: '面试已安排',
    description: '吴晓燕 技术面已安排，面试官：刘设计（设计总监），时间：5月28日 11:00',
    timestamp: '2026-05-28 09:00',
  },
  {
    id: 'evt-007',
    type: 'offer_update',
    title: 'Offer 审批中',
    description: '张明远的 Offer（高级前端工程师，月薪 35K）已提交审批，等待 HR 总监确认',
    timestamp: '2026-05-27 17:00',
  },
  {
    id: 'evt-008',
    type: 'candidate_entered',
    title: '新候选人进入流程',
    description: '黄志豪 通过 LinkedIn 进入「DevOps 工程师」岗位流程，AI 初筛匹配度 72%',
    timestamp: '2026-05-26 13:20',
  },
  {
    id: 'evt-009',
    type: 'ai_report',
    title: 'AI 评估报告生成',
    description: '周鹏飞的 AI 综合评估报告已生成，匹配度 75%，建议 HR 进一步沟通了解转型意愿',
    timestamp: '2026-05-26 10:00',
  },
  {
    id: 'evt-010',
    type: 'offer_update',
    title: 'Offer 已接受',
    description: '郑凯文已接受「高级前端工程师」Offer，预计 5月20日 入职',
    timestamp: '2026-05-20 10:00',
  },
];

export default timelineEvents;
