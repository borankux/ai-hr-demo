import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Briefcase,
  FileSearch,
  Brain,
  MessageSquare,
  CalendarCheck,
  Video,
  Award,
  UserPlus,
  HeartPulse,
} from 'lucide-react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP, ScrollTrigger)

interface ProcessStep {
  icon: React.ReactNode
  label: string
}

const steps: ProcessStep[] = [
  { icon: <Briefcase size={18} />, label: '岗位创建' },
  { icon: <FileSearch size={18} />, label: '简历获取' },
  { icon: <Brain size={18} />, label: 'AI 初筛' },
  { icon: <MessageSquare size={18} />, label: '候选人沟通' },
  { icon: <CalendarCheck size={18} />, label: '面试预约' },
  { icon: <Video size={18} />, label: '面试 Copilot' },
  { icon: <Award size={18} />, label: 'Offer' },
  { icon: <UserPlus size={18} />, label: '入职' },
  { icon: <HeartPulse size={18} />, label: '生命周期管理' },
]

export default function ProcessFlow() {
  const sectionRef = useRef<HTMLElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (prefersReduced || !sectionRef.current) return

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

      // Desktop horizontal flow
      const mm = gsap.matchMedia()

      mm.add('(min-width: 768px)', () => {
        const progressLine = sectionRef.current!.querySelector('.progress-line-fill')
        const stepNodes = sectionRef.current!.querySelectorAll('.step-node')

        gsap.set(stepNodes, { autoAlpha: 0.3, scale: 0.9 })

        if (progressLine) {
          gsap.fromTo(
            progressLine,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.process-track',
                start: 'top 75%',
                end: 'bottom 50%',
                scrub: 1,
              },
            },
          )
        }

        // Activate nodes as the progress line reaches them
        stepNodes.forEach((node, i) => {
          const triggerStart = i / steps.length
          ScrollTrigger.create({
            trigger: '.process-track',
            start: `${triggerStart * 100}% 75%`,
            onEnter: () => {
              gsap.to(node, {
                autoAlpha: 1,
                scale: 1,
                duration: 0.4,
                ease: 'back.out(1.4)',
              })
            },
            onLeaveBack: () => {
              gsap.to(node, {
                autoAlpha: 0.3,
                scale: 0.9,
                duration: 0.3,
                ease: 'power2.out',
              })
            },
          })
        })
      })

      // Mobile vertical timeline
      mm.add('(max-width: 767px)', () => {
        const stepNodes = sectionRef.current!.querySelectorAll('.step-node-mobile')

        gsap.set(stepNodes, { autoAlpha: 0, x: -30 })

        ScrollTrigger.batch(stepNodes, {
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              x: 0,
              stagger: 0.08,
              duration: 0.5,
              ease: 'power2.out',
            })
          },
          start: 'top 85%',
        })
      })
    },
    { scope: sectionRef, dependencies: [prefersReduced] },
  )

  return (
    <section ref={sectionRef} id="process" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="section-title text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            AI 驱动的<span className="gradient-text">全流程招聘</span>
          </h2>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            从岗位创建到员工生命周期管理，每一个环节都有 AI 助力
          </p>
        </div>

        {/* Desktop horizontal flow */}
        <div className="process-track hidden md:block relative">
          {/* Track line (background) */}
          <div className="absolute top-6 left-0 right-0 h-[2px] bg-white/5 rounded-full" />
          {/* Track line (progress) */}
          <div
            className="progress-line-fill absolute top-6 left-0 right-0 h-[2px] rounded-full origin-left"
            style={{
              background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4)',
            }}
          />

          {/* Steps */}
          <div className="relative flex justify-between">
            {steps.map((step, i) => (
              <div key={i} className="step-node flex flex-col items-center gap-3" style={{ flex: '1 1 0' }}>
                {/* Node circle */}
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-dark-800 border border-white/10 shadow-lg z-10">
                  <span className="text-blue-400">{step.icon}</span>
                </div>
                {/* Label */}
                <span className="text-xs text-gray-400 text-center whitespace-nowrap">{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile vertical timeline */}
        <div className="md:hidden space-y-0">
          {steps.map((step, i) => (
            <div key={i} className="step-node-mobile flex items-start gap-4 relative pb-8 last:pb-0">
              {/* Timeline line */}
              {i < steps.length - 1 && (
                <div className="absolute left-[19px] top-10 bottom-0 w-[2px] bg-white/5" />
              )}
              {/* Node */}
              <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-dark-800 border border-white/10 z-10">
                <span className="text-blue-400">{step.icon}</span>
              </div>
              {/* Content */}
              <div className="pt-2">
                <h4 className="text-sm font-medium text-white">{step.label}</h4>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
