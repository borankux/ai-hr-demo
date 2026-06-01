import { useRef, useEffect } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Link } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { NeonButton } from '@/components/ui'
import { FlowDiagram } from '@/components/ui'
import { ArrowRight, ChevronDown } from 'lucide-react'

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null)
  const flowRef = useRef<HTMLDivElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (prefersReduced || !containerRef.current) return
      const ctx = gsap.context(() => {
        // Title words stagger
        const titleWords = containerRef.current!.querySelectorAll('.hero-word')
        gsap.fromTo(
          titleWords,
          { autoAlpha: 0, y: 40 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: 0.12,
            duration: 0.7,
            ease: 'power3.out',
          },
        )

        // Subtitle
        gsap.fromTo(
          '.hero-subtitle',
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.6, ease: 'power2.out' },
        )

        // Description
        gsap.fromTo(
          '.hero-desc',
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.8, ease: 'power2.out' },
        )

        // CTAs
        gsap.fromTo(
          '.hero-cta',
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, delay: 1.0, ease: 'power2.out' },
        )

        // Right side flow diagram
        gsap.fromTo(
          '.hero-flow',
          { autoAlpha: 0, scale: 0.9, x: 30 },
          { autoAlpha: 1, scale: 1, x: 0, duration: 0.8, delay: 0.5, ease: 'power2.out' },
        )
      }, containerRef)

      return () => ctx.revert()
    },
    { scope: containerRef, dependencies: [prefersReduced] },
  )

  // Parallax on mouse move for the flow diagram
  useEffect(() => {
    if (prefersReduced || !flowRef.current) return

    const el = flowRef.current
    const handleMouseMove = (e: MouseEvent) => {
      const centerX = window.innerWidth / 2
      const centerY = window.innerHeight / 2
      const dx = (e.clientX - centerX) / centerX
      const dy = (e.clientY - centerY) / centerY

      gsap.to(el, {
        x: dx * 12,
        y: dy * 8,
        duration: 0.6,
        ease: 'power2.out',
      })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [prefersReduced])

  // Scroll indicator bounce
  useGSAP(
    () => {
      if (prefersReduced) return
      gsap.to('.scroll-indicator', {
        y: 8,
        repeat: -1,
        yoyo: true,
        duration: 1.2,
        ease: 'sine.inOut',
      })
    },
    { dependencies: [prefersReduced] },
  )

  const titleWords = ['AI', 'HR', '解决方案']

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center overflow-hidden pt-16"
    >
      {/* Background decorative elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-500/5 blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-purple-500/5 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-cyan-500/3 blur-[150px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - text */}
          <div className="space-y-8">
            <div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
                {titleWords.map((word, i) => (
                  <span key={i} className="hero-word inline-block mr-3">
                    {i === 2 ? (
                      <span className="gradient-text">{word}</span>
                    ) : (
                      <span className="text-white">{word}</span>
                    )}
                  </span>
                ))}
              </h1>
              <h2 className="hero-subtitle mt-4 text-xl sm:text-2xl font-medium text-gray-300">
                用 AI 重构招聘、协同、面试、入职与员工生命周期管理
              </h2>
            </div>

            <p className="hero-desc max-w-lg text-base text-gray-400 leading-relaxed">
              黑潮科技为企业提供从智能简历筛选到全生命周期管理的 AI HR 解决方案，
              覆盖招聘协同、AI 面试 Copilot、自动化入职流程，助力 HR 团队提效 10 倍。
            </p>

            <div className="flex flex-wrap gap-4 hero-cta">
              <Link to="/login">
                <NeonButton variant="primary" size="lg">
                  进入控制台 Demo
                  <ArrowRight size={16} />
                </NeonButton>
              </Link>
              <a href="#solutions">
                <NeonButton variant="secondary" size="lg">
                  查看解决方案
                </NeonButton>
              </a>
            </div>
          </div>

          {/* Right side - Flow Diagram */}
          <div ref={flowRef} className="hero-flow hidden lg:block" style={{ willChange: 'transform' }}>
            <div className="glass rounded-2xl p-6">
              <FlowDiagram />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 scroll-indicator">
        <ChevronDown size={24} className="text-gray-500" />
      </div>
    </section>
  )
}
