import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Menu, X, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const navLinks = [
  { label: '解决方案', href: '#solutions' },
  { label: '四种形态', href: '#features' },
  { label: '客户痛点', href: '#painpoints' },
  { label: '工作流', href: '#process' },
]

export default function Navbar() {
  const navRef = useRef<HTMLElement>(null)
  const prefersReduced = usePrefersReducedMotion()
  const [mobileOpen, setMobileOpen] = useState(false)

  useGSAP(
    () => {
      if (prefersReduced || !navRef.current) return

      const el = navRef.current

      ScrollTrigger.create({
        trigger: document.body,
        start: 'top -50px',
        onEnter: () => {
          gsap.to(el, {
            backgroundColor: 'rgba(10, 10, 15, 0.8)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            duration: 0.4,
            ease: 'power2.out',
          })
        },
        onLeaveBack: () => {
          gsap.to(el, {
            backgroundColor: 'rgba(10, 10, 15, 0)',
            backdropFilter: 'blur(0px)',
            borderBottom: '1px solid rgba(255,255,255,0)',
            duration: 0.4,
            ease: 'power2.out',
          })
        },
      })
    },
    { scope: navRef, dependencies: [prefersReduced] },
  )

  const handleLinkClick = (href: string) => {
    setMobileOpen(false)
    const el = document.querySelector(href)
    el?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 transition-colors duration-300"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
              黑潮科技
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => handleLinkClick(link.href)}
                className="text-sm text-gray-400 hover:text-white transition-colors duration-200"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200"
            >
              查看 Demo
            </Link>
            <a
              href="#contact"
              className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-2 text-sm font-medium text-white hover:shadow-[0_0_24px_rgba(99,102,241,0.4)] transition-all duration-200"
            >
              预约咨询
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-gray-400 hover:text-white p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden glass border-t border-white/5 px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => handleLinkClick(link.href)}
              className="block w-full text-left text-sm text-gray-400 hover:text-white py-2"
            >
              {link.label}
            </button>
          ))}
          <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
            <Link
              to="/login"
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-center text-gray-300"
              onClick={() => setMobileOpen(false)}
            >
              查看 Demo
            </Link>
            <a
              href="#contact"
              className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-2.5 text-sm text-center font-medium text-white"
              onClick={() => setMobileOpen(false)}
            >
              预约咨询
            </a>
          </div>
        </div>
      )}
    </nav>
  )
}
