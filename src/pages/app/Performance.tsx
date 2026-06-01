import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import StatCard from '@/components/ui/StatCard'
import NeonButton from '@/components/ui/NeonButton'
import AIStreamingText from '@/components/ui/AIStreamingText'
import {
  Clock, TrendingUp, AlertTriangle, CheckCircle2, Sparkles,
  BarChart3, Target, Star, Calendar
} from 'lucide-react'

gsap.registerPlugin(useGSAP)

const attendanceStats = [
  { label: '出勤率', value: 96, icon: <Clock size={18} />, change: '+2.1%', suffix: '%' },
  { label: '请假人次', value: 12, icon: <Calendar size={18} />, change: '-3' },
  { label: '加班工时', value: 156, icon: <TrendingUp size={18} />, change: '+15h', suffix: 'h' },
  { label: '异常打卡', value: 3, icon: <AlertTriangle size={18} />, change: '-2' },
]

const okrList = [
  {
    id: 'okr-1',
    objective: '提升招聘效率，缩短平均招聘周期至30天',
    keyResults: [
      { text: '建立标准化面试流程模板', progress: 100 },
      { text: '上线AI简历筛选系统', progress: 85 },
      { text: '优化候选人体验评分至4.5分以上', progress: 70 },
    ],
    owner: '李雪梅',
    overallProgress: 85,
  },
  {
    id: 'okr-2',
    objective: '完善员工培训体系，提升技能覆盖率',
    keyResults: [
      { text: '设计并上线12门内部课程', progress: 75 },
      { text: '培训满意度达到90%', progress: 88 },
      { text: '员工技能认证通过率提升20%', progress: 60 },
    ],
    owner: '黄丽萍',
    overallProgress: 74,
  },
  {
    id: 'okr-3',
    objective: '降低员工流失率至8%以下',
    keyResults: [
      { text: '建立员工满意度调查机制', progress: 90 },
      { text: '实施关键岗位保留计划', progress: 65 },
      { text: '完善离职面谈和分析流程', progress: 80 },
    ],
    owner: '李雪梅',
    overallProgress: 78,
  },
  {
    id: 'okr-4',
    objective: '推进HR数字化转型，提升HR工作效率',
    keyResults: [
      { text: '上线智能HR助手系统', progress: 95 },
      { text: '实现HR流程自动化率达到60%', progress: 55 },
      { text: 'HR团队人效提升30%', progress: 40 },
    ],
    owner: '张伟',
    overallProgress: 63,
  },
]

const performanceCycles = [
  { id: 'pc-1', name: '2026 Q2绩效周期', period: '2026.04 - 2026.06', status: '进行中', progress: 45 },
  { id: 'pc-2', name: '2026 Q1绩效周期', period: '2026.01 - 2026.03', status: '已结束', progress: 100 },
]

const aiPerformanceDraft = `张明远 2026 Q2绩效评语草稿：

【核心贡献】
1. 主导完成了前端架构重构项目，页面加载速度提升40%，用户体验显著改善
2. 独立设计了组件库体系，覆盖率达到80%以上，提升了团队开发效率
3. 在代码Review中表现积极，累计Review 50+次，代码质量把关严格

【能力评估】
- 技术能力：★★★★☆ 系统设计能力突出，代码质量高
- 协作能力：★★★★★ 跨团队沟通顺畅，乐于帮助同事
- 创新能力：★★★★☆ 提出并实施了多项技术改进方案

【待改进项】
建议加强对业务需求的深度理解，在技术方案设计时更多考虑业务场景

【综合评级】A（优秀）`

export default function PerformancePage() {
  const [showAiDraft, setShowAiDraft] = useState(false)
  const [aiStreaming, setAiStreaming] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // OKR progress bar animation
  useGSAP(() => {
    if (!pageRef.current) return
    const bars = pageRef.current.querySelectorAll('.okr-bar')
    bars.forEach(bar => {
      const target = bar.getAttribute('data-progress')
      gsap.fromTo(bar, { width: '0%' }, { width: `${target}%`, duration: 1.2, ease: 'power2.out', delay: 0.2 })
    })
  }, { scope: pageRef })

  // Anomaly flash
  useGSAP(() => {
    if (!pageRef.current) return
    const anomalies = pageRef.current.querySelectorAll('.anomaly-flash')
    anomalies.forEach(el => {
      gsap.to(el, { opacity: 0.4, repeat: -1, yoyo: true, duration: 2, ease: 'sine.inOut' })
    })
  }, { scope: pageRef })

  const handleGenerateDraft = () => {
    setShowAiDraft(true)
    setAiStreaming(true)
    setTimeout(() => setAiStreaming(false), 4000)
  }

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader title="考勤与绩效" subtitle="考勤统计、OKR管理与绩效评估" />
      </div>

      {/* Attendance Stats */}
      <div className="page-enter-item grid grid-cols-4 gap-4 mb-6">
        {attendanceStats.map(stat => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Attendance Anomaly */}
      <div className="page-enter-item mb-6">
        <h3 className="text-sm font-semibold text-white mb-3">考勤异常提醒</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { name: '刘思远', type: '迟到', date: '2026-05-29', time: '09:32' },
            { name: '杨晓红', type: '早退', date: '2026-05-28', time: '17:15' },
            { name: '孙浩', type: '漏打卡', date: '2026-05-27', time: '—' },
          ].map((a, i) => (
            <div key={i} className="anomaly-flash bg-orange-500/10 rounded-xl p-3 border border-orange-500/20 flex items-center gap-3">
              <AlertTriangle size={16} className="text-orange-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-white">{a.name} - {a.type}</p>
                <p className="text-[10px] text-gray-500">{a.date} {a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* OKR List */}
      <div className="page-enter-item mb-6">
        <h3 className="text-sm font-semibold text-white mb-3">OKR管理</h3>
        <div className="grid grid-cols-2 gap-4">
          {okrList.map(okr => (
            <GlassCard key={okr.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white leading-snug">{okr.objective}</p>
                  <p className="text-[10px] text-gray-500 mt-1">负责人：{okr.owner}</p>
                </div>
                <GlowBadge variant={okr.overallProgress >= 80 ? 'green' : okr.overallProgress >= 60 ? 'blue' : 'orange'} size="sm">
                  {okr.overallProgress}%
                </GlowBadge>
              </div>

              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-3">
                <div
                  className="okr-bar h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                  data-progress={okr.overallProgress}
                  style={{ width: '0%' }}
                />
              </div>

              <div className="space-y-2">
                {okr.keyResults.map((kr, j) => (
                  <div key={j}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs text-gray-300 flex items-center gap-1.5">
                        <Target size={10} className="text-blue-400" />
                        {kr.text}
                      </p>
                      <span className="text-[10px] text-gray-500">{kr.progress}%</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-blue-500/40" style={{ width: `${kr.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Performance Cycles */}
      <div className="page-enter-item mb-6">
        <h3 className="text-sm font-semibold text-white mb-3">绩效周期</h3>
        <div className="flex gap-4">
          {performanceCycles.map(cycle => (
            <GlassCard key={cycle.id} className="p-4 flex-1">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-white">{cycle.name}</h4>
                <GlowBadge variant={cycle.status === '进行中' ? 'blue' : 'green'} size="sm">{cycle.status}</GlowBadge>
              </div>
              <p className="text-xs text-gray-400 mb-3">{cycle.period}</p>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-green-500 transition-all" style={{ width: `${cycle.progress}%` }} />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* AI Performance Assistant */}
      <div className="page-enter-item">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">AI绩效助手</h3>
          <NeonButton size="sm" onClick={handleGenerateDraft}>
            <Sparkles size={12} /> 生成评语草稿
          </NeonButton>
        </div>
        {showAiDraft && (
          <GlassCard className="p-4">
            <div className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-xl p-4 border border-purple-500/20">
              <AIStreamingText text={aiPerformanceDraft} speed={15} isStreaming={aiStreaming} />
            </div>
            {!aiStreaming && (
              <div className="mt-3 flex gap-2">
                <NeonButton size="sm" variant="secondary">采用此评语</NeonButton>
                <NeonButton size="sm" variant="ghost">重新生成</NeonButton>
              </div>
            )}
          </GlassCard>
        )}
      </div>
    </div>
  )
}
