import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import NeonButton from '@/components/ui/NeonButton'
import Drawer from '@/components/ui/Drawer'
import AIStreamingText from '@/components/ui/AIStreamingText'
import { FileText, CheckCircle2, Clock, Sparkles, ArrowRight, User, Calendar } from 'lucide-react'
import offers from '@/data/offers'
import candidates from '@/data/candidates'
import jobs from '@/data/jobs'

gsap.registerPlugin(useGSAP)

const offerStatusMap: Record<string, { label: string; variant: 'blue' | 'green' | 'orange' | 'red' | 'purple' }> = {
  draft: { label: '草稿', variant: 'orange' },
  sent: { label: '已发送', variant: 'blue' },
  accepted: { label: '已接受', variant: 'green' },
  rejected: { label: '已拒绝', variant: 'red' },
  cancelled: { label: '已取消', variant: 'red' },
}

const approvalStatusMap: Record<string, { label: string; variant: 'blue' | 'green' | 'orange' | 'red' }> = {
  pending: { label: '待审批', variant: 'orange' },
  approved: { label: '已通过', variant: 'green' },
  rejected: { label: '已拒绝', variant: 'red' },
}

const approvalChain = [
  { role: 'HR专员', name: '黄丽萍', status: 'approved' },
  { role: 'HR总监', name: '李雪梅', status: 'approved' },
  { role: '部门负责人', name: '赵工', status: 'pending' },
  { role: 'CEO', name: '张伟', status: 'waiting' },
]

const onboardingColumns = [
  { id: 'materials', title: '材料收集', items: [
    { id: 't1', text: '身份证复印件', done: true },
    { id: 't2', text: '学历证明', done: true },
    { id: 't3', text: '银行账户信息', done: false },
    { id: 't4', text: '体检报告', done: false },
  ]},
  { id: 'contract', title: '合同签署', items: [
    { id: 't5', text: '劳动合同签署', done: false },
    { id: 't6', text: '保密协议签署', done: false },
  ]},
  { id: 'accounts', title: '账号开通', items: [
    { id: 't7', text: '企业邮箱', done: false },
    { id: 't8', text: '飞书账号', done: false },
    { id: 't9', text: 'GitLab账号', done: false },
  ]},
  { id: 'equipment', title: '设备准备', items: [
    { id: 't10', text: '笔记本电脑', done: false },
    { id: 't11', text: '显示器', done: false },
  ]},
  { id: 'training', title: '入职培训', items: [
    { id: 't12', text: '公司文化培训', done: false },
    { id: 't13', text: '制度规范培训', done: false },
    { id: 't14', text: '安全合规培训', done: false },
  ]},
  { id: 'goals', title: '试用期目标', items: [
    { id: 't15', text: '30天目标设定', done: false },
    { id: 't16', text: '60天目标设定', done: false },
    { id: 't17', text: '90天目标设定', done: false },
  ]},
]

const plan90 = [
  { period: '30天', title: '融入期', goals: ['熟悉团队和业务流程', '完成入职培训', '阅读核心代码/文档', '完成第一个小需求'], color: 'blue' },
  { period: '60天', title: '成长期', goals: ['独立承担模块开发', '参与技术方案设计', '完成2-3个中等需求', '建立跨团队协作关系'], color: 'purple' },
  { period: '90天', title: '产出期', goals: ['主导一个完整功能模块', '输出技术文档或分享', '通过转正评估', '制定下半年成长计划'], color: 'green' },
]

const candidateName = (id: string) => candidates.find(c => c.id === id)?.name || '未知'
const jobTitle = (id: string) => jobs.find(j => j.id === id)?.title || '未知'

export default function OnboardingPage() {
  const [selectedOffer, setSelectedOffer] = useState<string | null>(null)
  const [checkedTasks, setCheckedTasks] = useState<Set<string>>(new Set(['t1', 't2']))
  const [showAiPlan, setShowAiPlan] = useState(false)
  const [aiPlanStreaming, setAiPlanStreaming] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)
  const approvalRef = useRef<HTMLDivElement>(null)
  const timelinePlanRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Approval chain node lighting
  useGSAP(() => {
    if (!approvalRef.current) return
    const nodes = approvalRef.current.querySelectorAll('.approval-node')
    nodes.forEach((node, i) => {
      gsap.fromTo(
        node,
        { autoAlpha: 0, scale: 0.5 },
        { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.4)', delay: i * 0.25 }
      )
    })
  }, { scope: approvalRef, dependencies: [selectedOffer] })

  // 90-day plan timeline expand
  useGSAP(() => {
    if (!showAiPlan || !timelinePlanRef.current) return
    const items = timelinePlanRef.current.querySelectorAll('.plan-phase')
    gsap.fromTo(
      items,
      { autoAlpha: 0, x: -30 },
      { autoAlpha: 1, x: 0, stagger: 0.2, duration: 0.5, ease: 'power2.out' }
    )
    setAiPlanStreaming(true)
    setTimeout(() => setAiPlanStreaming(false), 2500)
  }, { scope: timelinePlanRef, dependencies: [showAiPlan] })

  const toggleTask = (id: string) => {
    setCheckedTasks(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedOfferData = offers.find(o => o.id === selectedOffer)

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader title="Offer与入职" subtitle="管理Offer审批流程与新员工入职" />
      </div>

      {/* Offer List */}
      <div className="page-enter-item mb-6">
        <h3 className="text-sm font-semibold text-white mb-3">Offer列表</h3>
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['候选人', '岗位', '薪资(万/年)', '审批状态', 'Offer状态', '预计入职', '操作'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {offers.map(offer => (
                  <tr key={offer.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-gray-200">{candidateName(offer.candidateId)}</td>
                    <td className="px-4 py-3 text-gray-400">{jobTitle(offer.jobId)}</td>
                    <td className="px-4 py-3 text-white font-medium">{(offer.salary * 12 / 10).toFixed(0)}W</td>
                    <td className="px-4 py-3"><GlowBadge variant={approvalStatusMap[offer.approvalStatus]?.variant || 'blue'} size="sm">{approvalStatusMap[offer.approvalStatus]?.label || offer.approvalStatus}</GlowBadge></td>
                    <td className="px-4 py-3"><GlowBadge variant={offerStatusMap[offer.offerStatus]?.variant || 'blue'} size="sm">{offerStatusMap[offer.offerStatus]?.label || offer.offerStatus}</GlowBadge></td>
                    <td className="px-4 py-3 text-gray-400">{offer.expectedOnboardDate}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelectedOffer(offer.id)} className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1">
                        详情 <ArrowRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Offer Detail Drawer */}
      <Drawer isOpen={!!selectedOffer} onClose={() => setSelectedOffer(null)} title="Offer详情" width="560px">
        {selectedOfferData && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">候选人</p>
                <p className="text-sm text-white mt-1">{candidateName(selectedOfferData.candidateId)}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">岗位</p>
                <p className="text-sm text-white mt-1">{jobTitle(selectedOfferData.jobId)}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">月薪</p>
                <p className="text-sm text-white mt-1">{selectedOfferData.salary}K</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">预计入职</p>
                <p className="text-sm text-white mt-1">{selectedOfferData.expectedOnboardDate}</p>
              </div>
            </div>

            {/* Approval Chain */}
            <div>
              <p className="text-xs text-gray-400 mb-3">审批链</p>
              <div ref={approvalRef} className="flex items-center gap-2">
                {approvalChain.map((node, i) => (
                  <div key={i} className="approval-node flex items-center gap-2">
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                      node.status === 'approved' ? 'bg-green-500/10 border-green-500/30' :
                      node.status === 'pending' ? 'bg-orange-500/10 border-orange-500/30 animate-pulse' :
                      'bg-white/[0.03] border-white/10'
                    }`}>
                      {node.status === 'approved' && <CheckCircle2 size={14} className="text-green-400" />}
                      {node.status === 'pending' && <Clock size={14} className="text-orange-400" />}
                      {node.status === 'waiting' && <div className="w-3.5 h-3.5 rounded-full bg-gray-600" />}
                      <div>
                        <p className="text-xs text-white">{node.name}</p>
                        <p className="text-[10px] text-gray-500">{node.role}</p>
                      </div>
                    </div>
                    {i < approvalChain.length - 1 && <ArrowRight size={14} className="text-gray-600" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Onboarding Task Board */}
      <div className="page-enter-item mb-6">
        <h3 className="text-sm font-semibold text-white mb-3">入职任务看板</h3>
        <div className="grid grid-cols-6 gap-3">
          {onboardingColumns.map(col => {
            const doneCount = col.items.filter(t => checkedTasks.has(t.id)).length
            return (
              <GlassCard key={col.id} className="p-3">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-medium text-white">{col.title}</h4>
                  <span className="text-[10px] text-gray-500">{doneCount}/{col.items.length}</span>
                </div>
                <div className="w-full h-1 bg-white/10 rounded-full mb-3">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${col.items.length > 0 ? (doneCount / col.items.length) * 100 : 0}%` }}
                  />
                </div>
                <div className="space-y-1.5">
                  {col.items.map(task => (
                    <label key={task.id} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={checkedTasks.has(task.id)}
                        onChange={() => toggleTask(task.id)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
                        checkedTasks.has(task.id)
                          ? 'bg-green-500/20 border-green-500/50 text-green-400'
                          : 'bg-white/[0.03] border-white/10 group-hover:border-white/30'
                      }`}>
                        {checkedTasks.has(task.id) && <CheckCircle2 size={10} />}
                      </div>
                      <span className={`text-xs transition-colors ${
                        checkedTasks.has(task.id) ? 'text-gray-500 line-through' : 'text-gray-300'
                      }`}>{task.text}</span>
                    </label>
                  ))}
                </div>
              </GlassCard>
            )
          })}
        </div>
      </div>

      {/* AI Onboarding Assistant */}
      <div className="page-enter-item">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">AI入职助手</h3>
          <NeonButton size="sm" onClick={() => setShowAiPlan(!showAiPlan)}>
            <Sparkles size={12} /> {showAiPlan ? '收起计划' : '生成30/60/90天计划'}
          </NeonButton>
        </div>
        {showAiPlan && (
          <div ref={timelinePlanRef} className="space-y-4">
            {plan90.map((phase, i) => (
              <div key={i} className="plan-phase">
                <GlassCard className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold ${
                      phase.color === 'blue' ? 'bg-blue-500/20 text-blue-400' :
                      phase.color === 'purple' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {phase.period}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{phase.title}</p>
                      <p className="text-xs text-gray-500">{phase.period}目标</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {phase.goals.map((goal, j) => {
                      const aiText = `• ${goal}`
                      return (
                        <div key={j} className="text-xs text-gray-300 leading-relaxed pl-2">
                          <AIStreamingText text={aiText} speed={20} isStreaming={aiPlanStreaming && i === 0 && j < 2} />
                        </div>
                      )
                    })}
                  </div>
                </GlassCard>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
