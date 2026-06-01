import { useRef, useState, useEffect } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  Briefcase,
  Users,
  FileText,
  CalendarDays,
  Send,
  UserCheck,
  Sparkles,
  ArrowRight,
  Upload,
  Bot,
  Clock,
  AlertCircle,
  CheckCircle2,
  Bell,
} from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useGsapPageEnter } from '@/hooks/useGsapPageEnter'
import StatCard from '@/components/ui/StatCard'
import GlassCard from '@/components/ui/GlassCard'
import NeonButton from '@/components/ui/NeonButton'
import Timeline from '@/components/ui/Timeline'
import timelineEvents from '@/data/timeline'

gsap.registerPlugin(useGSAP)

// --- Mock data ---

const statsData = [
  { label: '开放岗位', value: 12, icon: <Briefcase size={22} />, change: '+3 本月' },
  { label: '候选人总数', value: 248, icon: <Users size={22} />, change: '+15% 较上月' },
  { label: '待筛选简历', value: 73, icon: <FileText size={22} />, change: '+8 今日新增' },
  { label: '本周面试', value: 18, icon: <CalendarDays size={22} />, change: '-2 较上周' },
  { label: '待发 Offer', value: 4, icon: <Send size={22} />, change: '+2 待审批' },
  { label: '试用期员工', value: 9, icon: <UserCheck size={22} />, change: '+3 本月入职' },
]

interface TodoItem {
  id: string
  icon: React.ReactNode
  title: string
  description: string
  status: 'urgent' | 'pending' | 'info'
  statusLabel: string
}

const aiTodoItems: TodoItem[] = [
  {
    id: 'todo-1',
    icon: <Users size={18} />,
    title: '跟进候选人刘思琪',
    description: 'HR初筛阶段已停留3天，建议尽快安排电话沟通',
    status: 'urgent',
    statusLabel: '紧急',
  },
  {
    id: 'todo-2',
    icon: <Clock size={18} />,
    title: '确认张明远技术二面时间',
    description: '面试官孙总日程已更新，建议安排5月31日下午',
    status: 'pending',
    statusLabel: '待确认',
  },
  {
    id: 'todo-3',
    icon: <Bot size={18} />,
    title: '补充钱文静 AI 评估评价',
    description: 'AI 初筛报告已生成，匹配度 60%，需 HR 补充人工评价',
    status: 'pending',
    statusLabel: '待处理',
  },
  {
    id: 'todo-4',
    icon: <Send size={18} />,
    title: '处理冯宇航 Offer 审批',
    description: '面试评价优秀，薪资方案 30K 已确认，等待审批通过',
    status: 'urgent',
    statusLabel: '紧急',
  },
  {
    id: 'todo-5',
    icon: <AlertCircle size={18} />,
    title: '试用期提醒：郑凯文',
    description: '郑凯文入职已满1个月，需安排试用期中期面谈',
    status: 'info',
    statusLabel: '提醒',
  },
]

const funnelStages = [
  { label: '简历获取', count: 248, rate: '100%' },
  { label: 'AI 初筛', count: 186, rate: '75%' },
  { label: 'HR 初筛', count: 124, rate: '50%' },
  { label: '技术一面', count: 72, rate: '29%' },
  { label: '二面', count: 38, rate: '15%' },
  { label: 'Offer', count: 12, rate: '5%' },
  { label: '入职', count: 8, rate: '3%' },
]

const statusStyles: Record<string, { bg: string; text: string }> = {
  urgent: { bg: 'bg-red-500/20', text: 'text-red-400' },
  pending: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
  info: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
}

// --- Page Component ---

export default function DashboardPage() {
  const username = useAuthStore((s) => s.username)
  const pageRef = useRef<HTMLDivElement>(null)
  useGsapPageEnter(pageRef)

  const funnelRef = useRef<HTMLDivElement>(null)
  const todoRef = useRef<HTMLDivElement>(null)

  // Funnel stagger animation
  useGSAP(
    () => {
      if (!funnelRef.current) return
      const bars = funnelRef.current.querySelectorAll('.funnel-bar-fill')
      gsap.fromTo(
        bars,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          delay: 0.3,
        },
      )
    },
    { scope: funnelRef },
  )

  // Todo items stagger
  useGSAP(
    () => {
      if (!todoRef.current) return
      const items = todoRef.current.querySelectorAll('.todo-item')
      gsap.fromTo(
        items,
        { x: -20, autoAlpha: 0 },
        {
          x: 0,
          autoAlpha: 1,
          stagger: 0.08,
          duration: 0.4,
          ease: 'power2.out',
          delay: 0.2,
        },
      )
    },
    { scope: todoRef },
  )

  return (
    <div ref={pageRef} className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* ==================== Section 1: Welcome ==================== */}
      <section className="page-enter-item">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              欢迎回来，{username || 'HR 管理员'}
            </h1>
            <p className="mt-1 text-sm text-gray-400 flex items-center gap-1.5">
              <Sparkles size={14} className="text-blue-400" />
              AI 已为你整理 <span className="text-blue-400 font-medium">8</span> 个待处理招聘动作
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <NeonButton variant="primary" size="sm">
              <Briefcase size={14} />
              新建岗位
            </NeonButton>
            <NeonButton variant="secondary" size="sm">
              <Upload size={14} />
              导入简历
            </NeonButton>
            <NeonButton variant="secondary" size="sm">
              <Bot size={14} />
              启动AI初筛
            </NeonButton>
            <NeonButton variant="ghost" size="sm">
              <CalendarDays size={14} />
              查看面试安排
            </NeonButton>
          </div>
        </div>
      </section>

      {/* ==================== Section 2: Stat Cards ==================== */}
      <section className="page-enter-item grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statsData.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            change={stat.change}
          />
        ))}
      </section>

      {/* ==================== Section 3: AI Todo + Funnel ==================== */}
      <section className="page-enter-item grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: AI Todo List */}
        <GlassCard className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Sparkles size={16} className="text-blue-400" />
              AI 待办事项
            </h2>
            <span className="text-xs text-gray-500">{aiTodoItems.length} 项待处理</span>
          </div>
          <div ref={todoRef} className="space-y-3">
            {aiTodoItems.map((item) => {
              const style = statusStyles[item.status]
              return (
                <div
                  key={item.id}
                  className="todo-item group flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 transition-all duration-200 cursor-pointer"
                >
                  <div className="flex-shrink-0 mt-0.5 w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-white truncate">{item.title}</p>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${style.bg} ${style.text}`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-400 line-clamp-1">{item.description}</p>
                  </div>
                  <ArrowRight
                    size={14}
                    className="flex-shrink-0 mt-1.5 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
              )
            })}
          </div>
        </GlassCard>

        {/* Right: Recruitment Funnel */}
        <GlassCard className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <CheckCircle2 size={16} className="text-green-400" />
              招聘流程漏斗
            </h2>
            <span className="text-xs text-gray-500">全岗位汇总</span>
          </div>
          <div ref={funnelRef} className="space-y-2.5">
            {funnelStages.map((stage, idx) => {
              const maxWidth = 100
              const widthPercent = (stage.count / funnelStages[0].count) * maxWidth
              // Color gradient from blue to purple
              const hue = 220 + idx * 15
              return (
                <div key={stage.label} className="flex items-center gap-3">
                  <span className="w-20 text-xs text-gray-400 text-right flex-shrink-0">
                    {stage.label}
                  </span>
                  <div className="flex-1 h-7 bg-white/[0.05] rounded-lg overflow-hidden relative">
                    <div
                      className="funnel-bar-fill h-full rounded-lg origin-left"
                      style={{
                        width: `${widthPercent}%`,
                        background: `linear-gradient(90deg, hsl(${hue}, 70%, 55%), hsl(${hue + 20}, 80%, 60%))`,
                        transformOrigin: 'left center',
                      }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white/90">
                      {stage.count}
                    </span>
                  </div>
                  <span className="w-10 text-xs text-gray-500 text-right flex-shrink-0">
                    {stage.rate}
                  </span>
                </div>
              )
            })}
          </div>
        </GlassCard>
      </section>

      {/* ==================== Section 4: Timeline ==================== */}
      <section className="page-enter-item">
        <GlassCard className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Bell size={16} className="text-purple-400" />
              近期动态
            </h2>
            <button className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              查看全部
            </button>
          </div>
          <Timeline items={timelineEvents.slice(0, 8)} />
        </GlassCard>
      </section>
    </div>
  )
}
