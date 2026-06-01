import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Bot, LayoutDashboard, HeartPulse, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP, ScrollTrigger)

interface DemoCard {
  icon: React.ReactNode
  title: string
  description: string
  link: string
  gradient: string
}

const demos: DemoCard[] = [
  {
    icon: <Bot size={28} />,
    title: '进入招聘助手 Demo',
    description: '体验 AI 对话式招聘，从发布岗位到智能筛选全流程',
    link: '/app/assistant',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: <LayoutDashboard size={28} />,
    title: '进入招聘工作台 Demo',
    description: '体验可视化看板、候选人流转与团队协同',
    link: '/app/pipeline',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: <HeartPulse size={28} />,
    title: '进入全生命周期 HR Demo',
    description: '体验入职、绩效、离职管理的 AI 驱动平台',
    link: '/app/dashboard',
    gradient: 'from-cyan-500 to-blue-500',
  },
]

export default function DemoEntry() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (prefersReduced || !sectionRef.current) return

      // Title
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

      // Cards stagger
      const cards = sectionRef.current.querySelectorAll('.demo-card')
      gsap.set(cards, { autoAlpha: 0, y: 40 })

      ScrollTrigger.batch(cards, {
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            stagger: 0.12,
            duration: 0.6,
            ease: 'power2.out',
          })
        },
        start: 'top 80%',
      })

      // Hover scan line effect
      cards.forEach((card) => {
        const el = card as HTMLElement
        const scanLine = el.querySelector('.scan-line-overlay')

        el.addEventListener('mouseenter', () => {
          if (scanLine) {
            gsap.fromTo(
              scanLine,
              { x: '-100%' },
              { x: '100%', duration: 0.8, ease: 'power2.inOut' },
            )
          }
          gsap.to(el, {
            borderColor: 'rgba(99,102,241,0.3)',
            duration: 0.3,
          })
        })

        el.addEventListener('mouseleave', () => {
          gsap.to(el, {
            borderColor: 'rgba(255,255,255,0.06)',
            duration: 0.3,
          })
        })
      })
    },
    { scope: sectionRef, dependencies: [prefersReduced] },
  )

  return (
    <section ref={sectionRef} id="demo" className="relative py-24 lg:py-32">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[600px] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="section-title text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            立即体验 <span className="gradient-text">AI HR Demo</span>
          </h2>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            选择你想体验的场景，直接进入产品演示
          </p>
        </div>

        {/* Demo cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {demos.map((demo, i) => (
            <Link key={i} to={demo.link} className="demo-card group block">
              <div className="relative overflow-hidden rounded-2xl bg-white/[0.03] border border-white/[0.06] p-8 h-full transition-all duration-300 hover:bg-white/[0.06]">
                {/* Scan line overlay */}
                <div className="scan-line-overlay pointer-events-none absolute inset-0 -translate-x-full">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent skew-x-[-20deg]" />
                </div>

                <div className="relative space-y-5">
                  {/* Icon */}
                  <div
                    className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${demo.gradient}`}
                    style={{ opacity: 0.8 }}
                  >
                    <span className="text-white">{demo.icon}</span>
                  </div>

                  {/* Text */}
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">
                    {demo.title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {demo.description}
                  </p>

                  {/* Arrow */}
                  <div className="flex items-center gap-1 text-sm text-blue-400 group-hover:text-blue-300 transition-colors">
                    立即体验
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
