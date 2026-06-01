import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  FileStack,
  UsersRound,
  MessageCircleWarning,
  ClipboardCheck,
  Unplug,
  Repeat,
} from 'lucide-react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP, ScrollTrigger)

interface PainPoint {
  icon: React.ReactNode
  title: string
  description: string
  color: string
}

const painPoints: PainPoint[] = [
  {
    icon: <FileStack size={24} />,
    title: '简历堆积，筛选耗时长',
    description: '日均收到上百份简历，HR 手动筛选效率低下，优质候选人容易遗漏。',
    color: 'text-blue-400',
  },
  {
    icon: <UsersRound size={24} />,
    title: '候选人分散，状态不透明',
    description: '候选人信息散落在多个平台和表格中，招聘进度难以实时掌控。',
    color: 'text-purple-400',
  },
  {
    icon: <MessageCircleWarning size={24} />,
    title: '沟通跟进易遗漏，协同效率低',
    description: '跨部门面试官沟通不畅，候选人跟进无系统记录，重要信息丢失。',
    color: 'text-cyan-400',
  },
  {
    icon: <ClipboardCheck size={24} />,
    title: '面试评估不统一，决策慢',
    description: '面试官各自评估标准不一，反馈汇总周期长，决策依赖主观印象。',
    color: 'text-orange-400',
  },
  {
    icon: <Unplug size={24} />,
    title: '招聘与入职割裂，数据难沉淀',
    description: '从 Offer 到入职流程断层，历史招聘数据无法有效复用和分析。',
    color: 'text-pink-400',
  },
  {
    icon: <Repeat size={24} />,
    title: 'HR 重复事务多，管理成本高',
    description: '大量时间耗费在排期、提醒、表格填报等重复性事务上，人力成本居高不下。',
    color: 'text-green-400',
  },
]

export default function PainPoints() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (prefersReduced || !sectionRef.current) return

      // Title animation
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

      // Cards batch animation
      const cards = sectionRef.current.querySelectorAll('.pain-card')
      gsap.set(cards, { autoAlpha: 0, y: 40, scale: 0.95 })

      ScrollTrigger.batch(cards, {
        onEnter: (batch) => {
          batch.forEach((card, i) => {
            const tl = gsap.timeline({ delay: i * 0.08 })
            tl.to(card, {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.6,
              ease: 'power2.out',
            })
            // Icon bounce
            const icon = card.querySelector('.pain-icon')
            if (icon) {
              tl.fromTo(
                icon,
                { scale: 0 },
                { scale: 1, duration: 0.4, ease: 'back.out(1.7)' },
                '-=0.3',
              )
            }
          })
        },
        start: 'top 80%',
      })
    },
    { scope: sectionRef, dependencies: [prefersReduced] },
  )

  return (
    <section ref={sectionRef} id="painpoints" className="relative py-24 lg:py-32">
      {/* Grid background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg className="absolute inset-0 h-full w-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="section-title text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            HR 的六大痛点，<span className="gradient-text">AI 来解决</span>
          </h2>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            传统招聘流程中的核心瓶颈，每一个都有对应的 AI 解决方案
          </p>
        </div>

        {/* Pain points grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {painPoints.map((point, i) => (
            <div
              key={i}
              className="pain-card group relative rounded-2xl bg-white/[0.03] border border-white/[0.06] p-6 hover:bg-white/[0.06] hover:border-white/[0.1] transition-all duration-300"
            >
              {/* Glow on hover */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: 'radial-gradient(circle at 50% 0%, rgba(99,102,241,0.06), transparent 70%)',
                }}
              />

              <div className="relative space-y-4">
                <div className={`pain-icon inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/5 ${point.color}`}>
                  {point.icon}
                </div>
                <h3 className="text-lg font-semibold text-white group-hover:text-blue-300 transition-colors">
                  {point.title}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {point.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
