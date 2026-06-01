import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import NeonButton from '@/components/ui/NeonButton'
import AIStreamingText from '@/components/ui/AIStreamingText'
import { AlertTriangle, CheckCircle2, Clock, TrendingUp, User, Sparkles, ChevronRight } from 'lucide-react'
import employees from '@/data/employees'

gsap.registerPlugin(useGSAP)

interface ProbationEmployee {
  id: string
  name: string
  position: string
  department: string
  hireDate: string
  daysIn: number
  phase: 30 | 60 | 90
  riskLevel: 'low' | 'medium' | 'high'
  confirmDate: string
  progress: number
}

const probationEmployees: ProbationEmployee[] = [
  { id: 'emp-001', name: '郑凯文', position: '高级前端工程师', department: '技术部', hireDate: '2026-05-20', daysIn: 10, phase: 30, riskLevel: 'low', confirmDate: '2026-08-20', progress: 33 },
  { id: 'emp-002', name: '唐雪', position: '项目经理', department: '产品部', hireDate: '2026-04-15', daysIn: 45, phase: 60, riskLevel: 'low', confirmDate: '2026-07-15', progress: 67 },
  { id: 'emp-009', name: '孙浩', position: '前端工程师', department: '技术部', hireDate: '2026-05-06', daysIn: 24, phase: 30, riskLevel: 'medium', confirmDate: '2026-08-06', progress: 40 },
]

const phasePlans: Record<string, { goals: string[]; tasks: string[]; feedback: string; assessment: string }[]> = {
  '30': [
    { goals: ['熟悉团队和工作流程', '完成入职培训', '理解产品架构'], tasks: ['参加新人培训', '阅读技术文档', '完成环境搭建'], feedback: '学习能力强，融入团队快，代码风格规范。', assessment: '良好' },
  ],
  '60': [
    { goals: ['独立完成模块开发', '参与技术方案讨论', '输出第一版代码'], tasks: ['完成2个需求开发', '参与Sprint Review', '编写单元测试'], feedback: '能独立完成任务，但需加强系统设计能力。', assessment: '达标' },
  ],
  '90': [
    { goals: ['主导功能模块', '输出技术分享', '通过转正评估'], tasks: ['完成核心功能开发', '技术分享一次', '转正面谈'], feedback: '', assessment: '' },
  ],
}

const riskStyles: Record<string, { variant: 'green' | 'orange' | 'red'; label: string }> = {
  low: { variant: 'green', label: '低风险' },
  medium: { variant: 'orange', label: '中风险' },
  high: { variant: 'red', label: '高风险' },
}

export default function ProbationPage() {
  const [selectedEmp, setSelectedEmp] = useState<string | null>(null)
  const [aiStreaming, setAiStreaming] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Progress bar animation
  useGSAP(() => {
    if (!progressRef.current) return
    const bars = progressRef.current.querySelectorAll('.probation-bar')
    bars.forEach(bar => {
      const target = bar.getAttribute('data-progress')
      gsap.fromTo(bar, { width: '0%' }, { width: `${target}%`, duration: 1, ease: 'power2.out', delay: 0.3 })
    })
  }, { scope: progressRef })

  // Phase card stagger on selection
  useGSAP(() => {
    if (!selectedEmp || !pageRef.current) return
    const cards = pageRef.current.querySelectorAll('.phase-card')
    gsap.fromTo(cards, { autoAlpha: 0, y: 15 }, { autoAlpha: 1, y: 0, stagger: 0.15, duration: 0.4, ease: 'power2.out' })
  }, { scope: pageRef, dependencies: [selectedEmp] })

  // Risk pulse animation
  useGSAP(() => {
    if (!pageRef.current) return
    const riskItems = pageRef.current.querySelectorAll('.risk-pulse')
    riskItems.forEach(item => {
      if (item.getAttribute('data-risk') === 'high') {
        gsap.to(item, { opacity: 0.5, repeat: -1, yoyo: true, duration: 1, ease: 'sine.inOut' })
      }
    })
  }, { scope: pageRef })

  const handleAiSuggest = () => {
    setAiStreaming(true)
    setTimeout(() => setAiStreaming(false), 3000)
  }

  const selected = probationEmployees.find(e => e.id === selectedEmp)

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader title="试用期管理" subtitle="跟踪试用期员工进展，管理30/60/90天计划" />
      </div>

      {/* Probation Employee List */}
      <div className="page-enter-item mb-6" ref={progressRef}>
        <h3 className="text-sm font-semibold text-white mb-3">试用期员工</h3>
        <div className="grid grid-cols-3 gap-4">
          {probationEmployees.map(emp => {
            const risk = riskStyles[emp.riskLevel]
            const isActive = emp.id === selectedEmp
            return (
              <GlassCard
                key={emp.id}
                className={`p-4 cursor-pointer transition-all duration-200 ${isActive ? 'border-blue-500/40 bg-blue-500/[0.06]' : ''}`}
                onClick={() => setSelectedEmp(emp.id)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
                      {emp.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{emp.name}</p>
                      <p className="text-[11px] text-gray-500">{emp.position}</p>
                    </div>
                  </div>
                  <div className="risk-pulse" data-risk={emp.riskLevel}>
                    <GlowBadge variant={risk.variant} size="sm">{risk.label}</GlowBadge>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                  <div className="bg-white/[0.03] rounded-lg p-2">
                    <p className="text-[10px] text-gray-500">入职天数</p>
                    <p className="text-sm font-medium text-white">{emp.daysIn}</p>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2">
                    <p className="text-[10px] text-gray-500">当前阶段</p>
                    <p className="text-sm font-medium text-white">{emp.phase}天</p>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2">
                    <p className="text-[10px] text-gray-500">转正日期</p>
                    <p className="text-[10px] font-medium text-gray-300">{emp.confirmDate.slice(5)}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="probation-bar h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                    data-progress={emp.progress}
                    style={{ width: '0%' }}
                  />
                </div>
                <p className="text-[10px] text-gray-500 mt-1 text-right">{emp.progress}%</p>
              </GlassCard>
            )
          })}
        </div>
      </div>

      {/* Phase Plan Cards */}
      {selected && (
        <div className="page-enter-item mb-6">
          <h3 className="text-sm font-semibold text-white mb-3">
            {selected.name} - {selected.phase}天计划
            <span className="text-gray-500 font-normal ml-2">（入职 {selected.daysIn} 天）</span>
          </h3>
          <div className="grid grid-cols-3 gap-4">
            {[30, 60, 90].map((phase, i) => {
              const plan = phasePlans[String(phase)][0]
              const isCurrentPhase = phase === selected.phase
              return (
                <GlassCard key={phase} className={`phase-card p-4 ${isCurrentPhase ? 'border-blue-500/30' : ''}`}>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-white">{phase}天计划</h4>
                    {isCurrentPhase && <GlowBadge variant="blue" size="sm">当前阶段</GlowBadge>}
                    {!isCurrentPhase && phase < selected.phase && <GlowBadge variant="green" size="sm">已完成</GlowBadge>}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">目标</p>
                      {plan.goals.map((g, j) => (
                        <p key={j} className="text-xs text-gray-300 flex items-start gap-1.5">
                          <TrendingUp size={10} className="text-blue-400 mt-0.5 flex-shrink-0" />
                          {g}
                        </p>
                      ))}
                    </div>

                    <div>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">任务</p>
                      {plan.tasks.map((t, j) => (
                        <p key={j} className="text-xs text-gray-300 flex items-start gap-1.5">
                          <CheckCircle2 size={10} className="text-gray-500 mt-0.5 flex-shrink-0" />
                          {t}
                        </p>
                      ))}
                    </div>

                    {plan.feedback && (
                      <div className="bg-white/[0.03] rounded-lg p-2.5 border border-white/5">
                        <p className="text-[10px] text-gray-500 mb-1">反馈</p>
                        <p className="text-xs text-gray-300">{plan.feedback}</p>
                      </div>
                    )}

                    {plan.assessment && (
                      <div className="text-right">
                        <GlowBadge variant={plan.assessment === '良好' ? 'green' : 'blue'} size="sm">
                          评估：{plan.assessment}
                        </GlowBadge>
                      </div>
                    )}
                  </div>
                </GlassCard>
              )
            })}
          </div>
        </div>
      )}

      {/* AI Confirmation Suggestion */}
      {selected && (
        <div className="page-enter-item">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white">AI转正建议</h3>
            <NeonButton size="sm" onClick={handleAiSuggest}>
              <Sparkles size={12} /> 生成建议
            </NeonButton>
          </div>
          <GlassCard className="p-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <User size={14} className="text-blue-400" />
                  <span className="text-xs text-blue-300">工作表现摘要</span>
                </div>
                <div className="text-xs text-gray-300 leading-relaxed space-y-1">
                  <AIStreamingText
                    text="该员工在试用期内表现良好。技术能力扎实，能独立完成分配的任务。团队协作能力较强，与同事沟通顺畅。代码质量较高，遵循团队规范。建议重点关注系统设计能力的提升。"
                    speed={20}
                    isStreaming={aiStreaming}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={14} className="text-orange-400" />
                  <span className="text-xs text-orange-300">风险点</span>
                </div>
                <div className="space-y-2">
                  <div className="bg-orange-500/10 rounded-lg p-2.5 border border-orange-500/20">
                    <p className="text-xs text-gray-300">系统设计经验不足，建议安排导师指导</p>
                  </div>
                  <div className="bg-orange-500/10 rounded-lg p-2.5 border border-orange-500/20">
                    <p className="text-xs text-gray-300">跨部门沟通频率偏低，建议增加协作机会</p>
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 size={14} className="text-green-400" />
                  <span className="text-xs text-green-300">推荐结论</span>
                </div>
                <div className="bg-green-500/10 rounded-lg p-3 border border-green-500/20">
                  <AIStreamingText
                    text="综合评估：建议按期转正。\n\n该员工在试用期内各项指标达标，技术能力和团队协作能力表现良好。建议转正后制定系统设计能力提升计划，并安排参与更多跨部门项目。"
                    speed={20}
                    isStreaming={aiStreaming}
                  />
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}
