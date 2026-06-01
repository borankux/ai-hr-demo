import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Brain, LayoutDashboard, Zap, Users, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassCard } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP, ScrollTrigger)

interface FeatureCard {
  icon: React.ReactNode
  title: string
  subtitle: string
  capabilities: string[]
  target: string
  gradient: string
}

const features: FeatureCard[] = [
  {
    icon: <Brain size={28} />,
    title: '形态一｜智能招聘助手',
    subtitle: 'AI 对话式招聘，一句话发布岗位、筛选简历、生成报告',
    capabilities: [
      '自然语言发布岗位需求',
      'AI 智能简历匹配与评分',
      '自动生成候选人评估报告',
      '多轮对话式简历初筛',
    ],
    target: '适合中小团队，快速上手 AI 招聘',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: <LayoutDashboard size={28} />,
    title: '形态二｜招聘协同工作台',
    subtitle: '多人协作看板，简历流转、面试安排、Offer 审批一站搞定',
    capabilities: [
      '可视化候选人看板',
      '团队协作与评论系统',
      '面试日程自动同步',
      'Offer 流程审批追踪',
    ],
    target: '适合成长型企业，HR 团队协同提效',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: <Zap size={28} />,
    title: '形态三｜招聘自动化闭环',
    subtitle: '从 JD 到 Offer，全流程自动化触发，零手工操作',
    capabilities: [
      '简历自动抓取与入库',
      'AI 驱动的多轮候选人沟通',
      '面试智能排期与提醒',
      'Offer 生成与电子签章',
    ],
    target: '适合高并发招聘场景，规模化提效',
    gradient: 'from-cyan-500 to-blue-500',
  },
  {
    icon: <Users size={28} />,
    title: '形态四｜全生命周期 HR 系统',
    subtitle: '入职、试用期、绩效、离职全覆盖，数据驱动人才管理',
    capabilities: [
      '自动化入职引导流程',
      '试用期智能评估体系',
      '绩效目标对齐与追踪',
      '离职预测与人才保留',
    ],
    target: '适合中大型企业，一体化 HR 管理平台',
    gradient: 'from-orange-500 to-pink-500',
  },
]

export default function SolutionsOverview() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (prefersReduced || !sectionRef.current) return

      const cards = sectionRef.current.querySelectorAll('.feature-card')

      gsap.set(cards, { autoAlpha: 0, y: 60 })

      ScrollTrigger.batch(cards, {
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            stagger: 0.15,
            duration: 0.7,
            ease: 'power3.out',
          })
        },
        start: 'top 80%',
      })

      // Section title
      const title = sectionRef.current.querySelector('.section-title')
      if (title) {
        gsap.fromTo(
          title,
          { autoAlpha: 0, y: 30 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: title,
              start: 'top 85%',
            },
          },
        )
      }
    },
    { scope: sectionRef, dependencies: [prefersReduced] },
  )

  return (
    <section ref={sectionRef} id="features" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="section-title text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            四种产品形态，<span className="gradient-text">覆盖全场景</span>
          </h2>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            从初创团队到大型企业，按需选择，灵活组合
          </p>
        </div>

        {/* Feature cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {features.map((feature, i) => (
            <GlassCard
              key={i}
              hover3D
              glowBorder
              className="feature-card group p-6 lg:p-8"
            >
              <div className="space-y-5">
                {/* Icon */}
                <div
                  className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} bg-opacity-20`}
                  style={{
                    background: `linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))`,
                  }}
                >
                  <span className="text-blue-400 group-hover:text-blue-300 transition-colors">
                    {feature.icon}
                  </span>
                </div>

                {/* Title & subtitle */}
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-gray-400 leading-relaxed">
                    {feature.subtitle}
                  </p>
                </div>

                {/* Capabilities */}
                <ul className="space-y-2">
                  {feature.capabilities.map((cap, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="mt-1 flex-shrink-0 h-1.5 w-1.5 rounded-full bg-blue-400" />
                      {cap}
                    </li>
                  ))}
                </ul>

                {/* Target */}
                <p className="text-xs text-gray-500 italic">{feature.target}</p>

                {/* CTA */}
                <Link
                  to="/solutions"
                  className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors group/link"
                >
                  查看详情
                  <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  )
}
