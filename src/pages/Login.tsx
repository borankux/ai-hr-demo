import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useAuthStore } from '@/store/useAuthStore'
import type { Role } from '@/types'
import { Shield, Mic, Briefcase, UserCircle } from 'lucide-react'

gsap.registerPlugin(useGSAP)

// ---------------------------------------------------------------------------
// Role data
// ---------------------------------------------------------------------------

interface RoleOption {
  key: Role
  label: string
  description: string
  icon: React.ReactNode
  color: string
  colorBg: string
  colorBorder: string
  colorText: string
  colorGlow: string
  gradientFrom: string
  gradientTo: string
}

const roles: RoleOption[] = [
  {
    key: 'hr_admin',
    label: 'HR 管理员',
    description: '全面管理招聘、员工、审批流程',
    icon: <Shield size={28} />,
    color: 'blue',
    colorBg: 'bg-blue-500/10',
    colorBorder: 'border-blue-500/40',
    colorText: 'text-blue-400',
    colorGlow: 'rgba(59,130,246,0.4)',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-blue-600',
  },
  {
    key: 'interviewer',
    label: '面试官',
    description: '使用 AI Copilot 进行面试评估',
    icon: <Mic size={28} />,
    color: 'purple',
    colorBg: 'bg-purple-500/10',
    colorBorder: 'border-purple-500/40',
    colorText: 'text-purple-400',
    colorGlow: 'rgba(139,92,246,0.4)',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-purple-600',
  },
  {
    key: 'department_head',
    label: '部门负责人',
    description: '查看团队招聘与绩效数据',
    icon: <Briefcase size={28} />,
    color: 'cyan',
    colorBg: 'bg-cyan-500/10',
    colorBorder: 'border-cyan-500/40',
    colorText: 'text-cyan-400',
    colorGlow: 'rgba(6,182,212,0.4)',
    gradientFrom: 'from-cyan-500',
    gradientTo: 'to-cyan-600',
  },
  {
    key: 'employee',
    label: '员工',
    description: '查看个人信息、提交审批',
    icon: <UserCircle size={28} />,
    color: 'green',
    colorBg: 'bg-green-500/10',
    colorBorder: 'border-green-500/40',
    colorText: 'text-green-400',
    colorGlow: 'rgba(34,197,94,0.4)',
    gradientFrom: 'from-green-500',
    gradientTo: 'to-green-600',
  },
]

// ---------------------------------------------------------------------------
// Role Card component
// ---------------------------------------------------------------------------

function RoleCard({
  role,
  isSelected,
  onSelect,
}: {
  role: RoleOption
  isSelected: boolean
  onSelect: () => void
}) {
  const cardRef = useRef<HTMLButtonElement>(null)
  const borderRef = useRef<HTMLDivElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      const el = cardRef.current
      if (!el || prefersReduced) return

      // Animated gradient border on hover
      const onEnter = () => {
        gsap.to(el, {
          scale: 1.03,
          duration: 0.3,
          ease: 'power2.out',
        })
        if (borderRef.current) {
          gsap.to(borderRef.current, {
            opacity: 1,
            duration: 0.3,
          })
        }
      }

      const onLeave = () => {
        if (!isSelected) {
          gsap.to(el, {
            scale: 1,
            duration: 0.3,
            ease: 'power2.out',
          })
          if (borderRef.current) {
            gsap.to(borderRef.current, {
              opacity: 0.4,
              duration: 0.3,
            })
          }
        }
      }

      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)

      return () => {
        el.removeEventListener('mouseenter', onEnter)
        el.removeEventListener('mouseleave', onLeave)
      }
    },
    { scope: cardRef, dependencies: [isSelected, prefersReduced] },
  )

  // Animate selection change
  useGSAP(
    () => {
      const el = cardRef.current
      if (!el || prefersReduced) return

      if (isSelected) {
        gsap.to(el, {
          scale: 1.05,
          duration: 0.35,
          ease: 'back.out(1.4)',
        })
        if (borderRef.current) {
          gsap.to(borderRef.current, {
            opacity: 1,
            duration: 0.3,
          })
        }
      } else {
        gsap.to(el, {
          scale: 1,
          duration: 0.3,
          ease: 'power2.out',
        })
        if (borderRef.current) {
          gsap.to(borderRef.current, {
            opacity: 0.4,
            duration: 0.3,
          })
        }
      }
    },
    { scope: cardRef, dependencies: [isSelected, prefersReduced] },
  )

  return (
    <button
      ref={cardRef}
      onClick={onSelect}
      className={`
        group relative w-full cursor-pointer overflow-hidden rounded-2xl
        border bg-white/[0.03] p-6 text-left backdrop-blur-sm
        transition-colors duration-200
        ${isSelected ? `${role.colorBorder} bg-white/[0.06]` : 'border-white/10 hover:bg-white/[0.05]'}
      `}
      style={{
        boxShadow: isSelected ? `0 0 30px ${role.colorGlow}` : 'none',
      }}
    >
      {/* Animated gradient border overlay */}
      <div
        ref={borderRef}
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          opacity: isSelected ? 1 : 0.4,
          background: `linear-gradient(135deg, ${role.colorGlow.replace(/[\d.]+\)$/, '0.1)')}, transparent 50%)`,
          transition: 'none',
        }}
      />

      {/* Shimmer sweep on hover */}
      <div
        className="pointer-events-none absolute inset-0 -translate-x-full opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      >
        <div
          className="h-full w-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${role.colorGlow.replace(/[\d.]+\)$/, '0.06)')}, transparent)`,
            animation: 'shimmer-sweep 2s ease-in-out infinite',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-start gap-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${role.colorBg} ${role.colorText}`}
        >
          {role.icon}
        </div>
        <div>
          <h3 className="text-base font-semibold text-white">{role.label}</h3>
          <p className="mt-1 text-sm text-white/40">{role.description}</p>
        </div>
        {isSelected && (
          <div
            className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${role.colorText}`}
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
            已选择
          </div>
        )}
      </div>
    </button>
  )
}

// ---------------------------------------------------------------------------
// Main Login Page
// ---------------------------------------------------------------------------

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const pageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  // Page entrance animation
  useGSAP(
    () => {
      if (prefersReduced || !cardRef.current) return

      gsap.set(cardRef.current, { autoAlpha: 0, scale: 0.8 })

      gsap.to(cardRef.current, {
        autoAlpha: 1,
        scale: 1,
        duration: 0.8,
        ease: 'back.out(1.7)',
        delay: 0.15,
      })

      // Stagger role cards
      const roleCards = cardRef.current.querySelectorAll('.role-card-item')
      gsap.set(roleCards, { autoAlpha: 0, y: 20 })
      gsap.to(roleCards, {
        autoAlpha: 1,
        y: 0,
        stagger: 0.08,
        duration: 0.5,
        ease: 'power2.out',
        delay: 0.5,
      })
    },
    { scope: pageRef, dependencies: [prefersReduced] },
  )

  const handleEnter = useCallback(() => {
    if (!selectedRole || isTransitioning) return

    setIsTransitioning(true)

    if (prefersReduced || !pageRef.current) {
      login(selectedRole)
      navigate('/app/dashboard')
      return
    }

    // Fade out the entire page, then navigate
    gsap.to(pageRef.current, {
      autoAlpha: 0,
      scale: 0.98,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        login(selectedRole)
        navigate('/app/dashboard')
      },
    })
  }, [selectedRole, isTransitioning, login, navigate, prefersReduced])

  return (
    <div
      ref={pageRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dark-900 px-4 py-12"
    >
      {/* Background ambient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-32 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(59,130,246,0.4), transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.4), transparent 70%)',
          }}
        />
      </div>

      {/* Main card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-lg"
      >
        {/* Brand */}
        <div className="mb-8 text-center">
          <h1 className="gradient-text text-3xl font-bold">黑潮科技</h1>
          <p className="mt-2 text-sm tracking-wide text-white/40">
            AI HR Demo Console
          </p>
        </div>

        {/* Role selection grid */}
        <div className="grid grid-cols-2 gap-4">
          {roles.map((role) => (
            <div key={role.key} className="role-card-item">
              <RoleCard
                role={role}
                isSelected={selectedRole === role.key}
                onSelect={() => setSelectedRole(role.key)}
              />
            </div>
          ))}
        </div>

        {/* Enter button */}
        <button
          onClick={handleEnter}
          disabled={!selectedRole || isTransitioning}
          className={`
            mt-8 w-full rounded-xl py-3.5 text-sm font-semibold
            transition-all duration-300
            ${
              selectedRole && !isTransitioning
                ? 'cursor-pointer bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:shadow-[0_0_30px_rgba(99,102,241,0.35)]'
                : 'cursor-not-allowed bg-white/5 text-white/25'
            }
          `}
        >
          {isTransitioning ? '正在进入...' : '进入 Demo'}
        </button>

        {/* Footer note */}
        <p className="mt-6 text-center text-xs text-white/20">
          本系统为前端演示，所有数据为 Mock Data
        </p>
      </div>
    </div>
  )
}
