import { useState, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Bot,
  Columns3,
  MessageSquare,
  Calendar,
  Mic,
  FileCheck,
  Users,
  Clock,
  Shield,
  BarChart3,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface MenuItem {
  label: string
  icon: React.ComponentType<{ className?: string }>
  path: string
}

const menuItems: MenuItem[] = [
  { label: '总览', icon: LayoutDashboard, path: '/app/dashboard' },
  { label: '岗位管理', icon: Briefcase, path: '/app/jobs' },
  { label: '简历与候选人', icon: FileText, path: '/app/candidates' },
  { label: 'AI 招聘助手', icon: Bot, path: '/app/assistant' },
  { label: '招聘流程看板', icon: Columns3, path: '/app/pipeline' },
  { label: '候选人沟通', icon: MessageSquare, path: '/app/communication' },
  { label: '面试管理', icon: Calendar, path: '/app/interviews' },
  { label: '面试 Copilot', icon: Mic, path: '/app/interview-copilot' },
  { label: 'Offer 与入职', icon: FileCheck, path: '/app/onboarding' },
  { label: '员工档案', icon: Users, path: '/app/employees' },
  { label: '试用期管理', icon: Clock, path: '/app/probation' },
  { label: '审批与制度问答', icon: Shield, path: '/app/policy' },
  { label: '考勤与绩效', icon: BarChart3, path: '/app/performance' },
  { label: '离职与权限', icon: LogOut, path: '/app/offboarding' },
  { label: '设置', icon: Settings, path: '/app/settings' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const sidebarRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (sidebarRef.current) {
        gsap.to(sidebarRef.current, {
          width: collapsed ? 72 : 240,
          duration: 0.3,
          ease: 'power2.out',
        })
      }
    },
    { scope: sidebarRef, dependencies: [collapsed] },
  )

  const isActive = (path: string) => location.pathname === path

  return (
    <div
      ref={sidebarRef}
      className="relative flex h-full flex-col border-r border-white/5 bg-dark-800"
      style={{ width: 240 }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center border-b border-white/5 px-4">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple">
            <span className="text-sm font-bold text-white">黑</span>
          </div>
          {!collapsed && (
            <span className="whitespace-nowrap text-base font-semibold text-white">
              黑潮科技
            </span>
          )}
        </div>
      </div>

      {/* Menu items */}
      <nav className="flex-1 overflow-y-auto py-2">
        {menuItems.map((item) => {
          const active = isActive(item.path)
          const Icon = item.icon
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`group relative flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                active
                  ? 'text-neon-blue'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {/* Active indicator */}
              {active && (
                <div className="absolute left-0 top-0 h-full w-[3px] rounded-r bg-neon-blue" />
              )}
              {/* Hover glow bar */}
              <div className="absolute left-0 top-0 h-full w-[3px] rounded-r bg-neon-blue opacity-0 transition-opacity group-hover:opacity-50" />

              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && (
                <span className="whitespace-nowrap text-sm">{item.label}</span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-white/5 p-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  )
}
