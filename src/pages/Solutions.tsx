import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import {
  FileText,
  Brain,
  Users,
  MessageSquare,
  ClipboardList,
  Kanban,
  UserCheck,
  FolderOpen,
  Phone,
  Repeat,
  Bot,
  CalendarCheck,
  Headphones,
  Gift,
  UserPlus,
  Archive,
  ShieldCheck,
  HelpCircle,
  Clock,
  TrendingUp,
  LogOut,
  Mail,
  Link,
  Search,
  BarChart3,
  ListChecks,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

interface SolutionModule {
  icon: React.ReactNode
  label: string
}

interface SolutionData {
  id: string
  index: number
  title: string
  problem: string
  modules: SolutionModule[]
  outputs: string[]
  colorClass: string
  colorBg: string
  colorBorder: string
  colorText: string
  colorGlow: string
  gradientFrom: string
  gradientTo: string
}

const solutions: SolutionData[] = [
  {
    id: 'smart-recruit',
    index: 1,
    title: '智能招聘助手',
    problem: 'HR 和面试官没有足够时间深度分析简历',
    modules: [
      { icon: <FileText size={18} />, label: 'JD 生成与优化' },
      { icon: <Brain size={18} />, label: '简历解析与 AI 初筛' },
      { icon: <Users size={18} />, label: '候选人画像与匹配建议' },
      { icon: <ClipboardList size={18} />, label: '面试题生成与追问建议' },
      { icon: <MessageSquare size={18} />, label: '面试纪要与评估草稿' },
    ],
    outputs: ['候选人摘要', '匹配分', '风险点', '面试建议', '评估草稿'],
    colorClass: 'text-blue-400',
    colorBg: 'bg-blue-500/10',
    colorBorder: 'border-blue-500/30',
    colorText: 'text-blue-300',
    colorGlow: '0 0 30px rgba(59,130,246,0.15)',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-blue-600',
  },
  {
    id: 'recruit-workbench',
    index: 2,
    title: '招聘协同工作台',
    problem: '岗位、候选人、面试官、沟通记录分散',
    modules: [
      { icon: <Kanban size={18} />, label: '岗位管理' },
      { icon: <UserCheck size={18} />, label: '候选人管理' },
      { icon: <FolderOpen size={18} />, label: '人才池沉淀' },
      { icon: <BarChart3 size={18} />, label: '招聘流程看板' },
      { icon: <Phone size={18} />, label: '沟通记录' },
      { icon: <Repeat size={18} />, label: '面试轮次管理' },
    ],
    outputs: ['统一工作台', '候选人状态流转', '招聘协同记录', '面试过程沉淀'],
    colorClass: 'text-purple-400',
    colorBg: 'bg-purple-500/10',
    colorBorder: 'border-purple-500/30',
    colorText: 'text-purple-300',
    colorGlow: '0 0 30px rgba(139,92,246,0.15)',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-purple-600',
  },
  {
    id: 'recruit-automation',
    index: 3,
    title: '招聘自动化闭环',
    problem: '招聘链路长，沟通和约面消耗大量人力',
    modules: [
      { icon: <Mail size={18} />, label: '多渠道简历接入' },
      { icon: <Search size={18} />, label: '外部信息补全' },
      { icon: <ListChecks size={18} />, label: '候选人调查' },
      { icon: <Bot size={18} />, label: '候选人沟通 Agent' },
      { icon: <CalendarCheck size={18} />, label: '自动约面与提醒' },
      { icon: <Headphones size={18} />, label: '面试 Copilot' },
      { icon: <Gift size={18} />, label: 'Offer 流程' },
    ],
    outputs: [
      '自动化招聘漏斗',
      '候选人跟进建议',
      '面试纪要',
      '多轮评估汇总',
      'Offer 过程记录',
    ],
    colorClass: 'text-cyan-400',
    colorBg: 'bg-cyan-500/10',
    colorBorder: 'border-cyan-500/30',
    colorText: 'text-cyan-300',
    colorGlow: '0 0 30px rgba(6,182,212,0.15)',
    gradientFrom: 'from-cyan-500',
    gradientTo: 'to-cyan-600',
  },
  {
    id: 'full-hr',
    index: 4,
    title: '全生命周期 HR 系统',
    problem: '招聘、入职、员工管理、绩效、离职数据割裂',
    modules: [
      { icon: <UserPlus size={18} />, label: '入职管理' },
      { icon: <Archive size={18} />, label: '员工档案' },
      { icon: <Clock size={18} />, label: '试用期管理' },
      { icon: <ShieldCheck size={18} />, label: '审批流与制度问答' },
      { icon: <TrendingUp size={18} />, label: '考勤绩效与成长' },
      { icon: <LogOut size={18} />, label: '离职权限与合规管理' },
    ],
    outputs: [
      '员工生命周期视图',
      '入职任务清单',
      '试用期跟踪',
      'HR 自助问答',
      '权限回收与离职交接',
    ],
    colorClass: 'text-indigo-400',
    colorBg: 'bg-indigo-500/10',
    colorBorder: 'border-indigo-500/30',
    colorText: 'text-indigo-300',
    colorGlow: '0 0 30px rgba(99,102,241,0.15)',
    gradientFrom: 'from-indigo-500',
    gradientTo: 'to-purple-600',
  },
]

// ---------------------------------------------------------------------------
// Sub-component: Solution Section
// ---------------------------------------------------------------------------

function SolutionSection({ data }: { data: SolutionData }) {
  const sectionRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section) return

      const leftText = section.querySelector<HTMLElement>('.sol-left')
      const moduleCards = section.querySelectorAll<HTMLElement>('.sol-module')
      const outputs = section.querySelector<HTMLElement>('.sol-outputs')

      // Set initial states
      if (leftText) {
        gsap.set(leftText, { autoAlpha: 0, x: -30 })
      }
      gsap.set(moduleCards, { autoAlpha: 0, y: 20, scale: 0.95 })
      if (outputs) {
        gsap.set(outputs, { autoAlpha: 0, y: 15 })
      }

      // Main timeline triggered by scroll
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          end: 'bottom 40%',
          toggleActions: 'play none none reverse',
        },
      })

      if (leftText) {
        tl.to(leftText, {
          autoAlpha: 1,
          x: 0,
          duration: 0.7,
          ease: 'power2.out',
        })
      }

      tl.to(
        moduleCards,
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          stagger: 0.08,
          duration: 0.5,
          ease: 'power2.out',
        },
        '-=0.3',
      )

      if (outputs) {
        tl.to(
          outputs,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
          },
          '-=0.2',
        )
      }
    },
    { scope: sectionRef },
  )

  return (
    <div
      ref={sectionRef}
      className="relative min-h-[70vh] py-20 px-4 md:px-8 lg:px-16"
    >
      {/* Background glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 30% 50%, ${data.colorGlow.match(/rgba\([^)]+\)/)?.[0] ?? 'transparent'}, transparent)`,
        }}
      />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-10 lg:flex-row lg:gap-16">
        {/* Left: Title + Problem */}
        <div className="sol-left flex flex-col gap-6 lg:w-[380px] lg:shrink-0">
          {/* Index badge */}
          <div
            className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${data.colorBg} ${data.colorText}`}
            style={{ boxShadow: data.colorGlow }}
          >
            <span className="font-mono text-xs opacity-60">0{data.index}</span>
            <span className="h-3 w-px bg-white/20" />
            <span>形态 {data.index}</span>
          </div>

          <h2 className={`text-3xl font-bold md:text-4xl ${data.colorClass}`}>
            {data.title}
          </h2>

          <div className="flex items-start gap-3 rounded-xl bg-white/5 p-4 backdrop-blur-sm">
            <HelpCircle size={20} className="mt-0.5 shrink-0 text-white/40" />
            <p className="text-sm leading-relaxed text-white/60">
              <span className="font-medium text-white/80">解决问题：</span>
              {data.problem}
            </p>
          </div>

          {/* Outputs */}
          <div className="sol-outputs">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/40">
              输出结果
            </p>
            <div className="flex flex-wrap gap-2">
              {data.outputs.map((output) => (
                <span
                  key={output}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${data.colorBg} ${data.colorText} border ${data.colorBorder}`}
                >
                  {output}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Module cards grid */}
        <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.modules.map((mod, i) => (
            <div
              key={i}
              className={`sol-module group relative overflow-hidden rounded-2xl border bg-white/[0.03] p-5 backdrop-blur-sm transition-colors duration-300 hover:bg-white/[0.06] ${data.colorBorder}`}
              style={{ boxShadow: '0 0 0 rgba(0,0,0,0)' }}
            >
              {/* Hover glow */}
              <div
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ boxShadow: `inset 0 0 30px ${data.colorGlow.match(/rgba\([^)]+\)/)?.[0]?.replace('0.15', '0.08') ?? 'transparent'}` }}
              />
              <div className="relative z-10 flex items-start gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${data.colorBg} ${data.colorClass}`}
                >
                  {mod.icon}
                </div>
                <span className="mt-1 text-sm font-medium text-white/80">
                  {mod.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function SolutionsPage() {
  const pageRef = useRef<HTMLDivElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (prefersReduced || !pageRef.current) return

      const page = pageRef.current

      // Hero entrance
      const heroTitle = page.querySelector<HTMLElement>('.hero-title')
      const heroSub = page.querySelector<HTMLElement>('.hero-sub')
      const heroLine = page.querySelector<HTMLElement>('.hero-line')

      if (heroTitle) gsap.set(heroTitle, { autoAlpha: 0, y: 30 })
      if (heroSub) gsap.set(heroSub, { autoAlpha: 0, y: 20 })
      if (heroLine) gsap.set(heroLine, { scaleX: 0 })

      const heroTl = gsap.timeline({ delay: 0.2 })
      if (heroTitle) {
        heroTl.to(heroTitle, {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
        })
      }
      if (heroSub) {
        heroTl.to(
          heroSub,
          { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.4',
        )
      }
      if (heroLine) {
        heroTl.to(
          heroLine,
          { scaleX: 1, duration: 0.8, ease: 'power2.inOut' },
          '-=0.3',
        )
      }

      // Background color transitions between sections
      const bg = page.querySelector<HTMLElement>('.solutions-bg')
      if (bg) {
        const bgColors = [
          'rgba(59,130,246,0.04)',   // blue
          'rgba(139,92,246,0.04)',   // purple
          'rgba(6,182,212,0.04)',    // cyan
          'rgba(99,102,241,0.04)',   // indigo-purple
        ]

        solutions.forEach((sol, i) => {
          ScrollTrigger.create({
            trigger: `.solution-section-${sol.id}`,
            start: 'top 60%',
            end: 'bottom 40%',
            onEnter: () => {
              gsap.to(bg, {
                backgroundColor: bgColors[i],
                duration: 0.8,
                ease: 'power2.out',
              })
            },
            onEnterBack: () => {
              gsap.to(bg, {
                backgroundColor: bgColors[i],
                duration: 0.8,
                ease: 'power2.out',
              })
            },
          })
        })
      }
    },
    { scope: pageRef, dependencies: [prefersReduced] },
  )

  return (
    <div ref={pageRef} className="relative min-h-screen overflow-hidden bg-dark-900">
      {/* Animated background layer */}
      <div className="solutions-bg pointer-events-none fixed inset-0 z-0 transition-colors" />

      {/* Content */}
      <div className="relative z-10">
        {/* Hero */}
        <section className="flex flex-col items-center px-6 pt-28 pb-16 text-center">
          <h1 className="hero-title gradient-text max-w-3xl text-4xl font-bold leading-snug md:text-5xl lg:text-6xl">
            四种灵活形态，适配不同阶段的 HR 数字化需求
          </h1>
          <p className="hero-sub mt-6 max-w-xl text-lg text-white/50">
            可从单点提效开始，也可扩展为完整 HR 操作系统
          </p>
          <div
            className="hero-line mt-10 h-px w-48 origin-left"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(59,130,246,0.5), rgba(139,92,246,0.5), transparent)',
            }}
          />
        </section>

        {/* Solution Sections */}
        {solutions.map((sol) => (
          <div key={sol.id} className={`solution-section-${sol.id}`}>
            <SolutionSection data={sol} />
          </div>
        ))}

        {/* Bottom CTA */}
        <section className="flex flex-col items-center gap-6 px-6 py-24 text-center">
          <p className="text-lg text-white/40">
            根据团队规模与需求，选择最适合的起步方式
          </p>
          <a
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition-shadow hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]"
          >
            开始体验
            <Link size={16} />
          </a>
        </section>
      </div>
    </div>
  )
}
