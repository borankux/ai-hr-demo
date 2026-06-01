import { useState, useRef, useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Bell, ChevronRight } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'

interface SearchResult {
  type: 'candidate' | 'job'
  name: string
  detail: string
}

const mockCandidates = [
  { name: '李明', detail: '高级前端工程师' },
  { name: '王芳', detail: '产品经理' },
  { name: '张伟', detail: 'AI 算法工程师' },
  { name: '刘洋', detail: 'UI 设计师' },
]

const mockJobs = [
  { name: '高级前端工程师', detail: '技术部 / 30-50K' },
  { name: '产品经理', detail: '产品部 / 25-40K' },
  { name: 'AI 算法工程师', detail: 'AI 部 / 40-60K' },
]

const routeLabels: Record<string, string> = {
  dashboard: '总览',
  jobs: '岗位管理',
  candidates: '简历与候选人',
  assistant: 'AI 招聘助手',
  pipeline: '招聘流程看板',
  communication: '候选人沟通',
  interviews: '面试管理',
  'interview-copilot': '面试 Copilot',
  onboarding: 'Offer 与入职',
  employees: '员工档案',
  probation: '试用期管理',
  policy: '审批与制度问答',
  performance: '考勤与绩效',
  offboarding: '离职与权限',
  settings: '设置',
}

export default function Topbar() {
  const location = useLocation()
  const username = useAuthStore((s) => s.username)
  const role = useAuthStore((s) => s.role)
  const [searchQuery, setSearchQuery] = useState('')
  const [showResults, setShowResults] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  // Breadcrumb
  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean)
    return segments.map((seg, i) => ({
      label: routeLabels[seg] || seg,
      path: '/' + segments.slice(0, i + 1).join('/'),
    }))
  }, [location.pathname])

  // Search results
  const searchResults = useMemo<SearchResult[]>(() => {
    if (!searchQuery.trim()) return []
    const q = searchQuery.toLowerCase()
    const results: SearchResult[] = []
    mockCandidates
      .filter((c) => c.name.includes(q) || c.detail.toLowerCase().includes(q))
      .forEach((c) => results.push({ type: 'candidate', name: c.name, detail: c.detail }))
    mockJobs
      .filter((j) => j.name.includes(q) || j.detail.toLowerCase().includes(q))
      .forEach((j) => results.push({ type: 'job', name: j.name, detail: j.detail }))
    return results.slice(0, 6)
  }, [searchQuery])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="glass flex h-16 shrink-0 items-center justify-between px-6">
      {/* Left: Breadcrumbs */}
      <div className="flex items-center gap-1 text-sm">
        {breadcrumbs.map((crumb, i) => (
          <span key={crumb.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 text-gray-600" />}
            <span className={i === breadcrumbs.length - 1 ? 'text-white' : 'text-gray-500'}>
              {crumb.label}
            </span>
          </span>
        ))}
      </div>

      {/* Center: Search */}
      <div ref={searchRef} className="relative">
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-dark-800 px-3 py-1.5">
          <Search className="h-4 w-4 text-gray-500" />
          <input
            type="text"
            placeholder="搜索候选人、岗位..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setShowResults(true)
            }}
            onFocus={() => setShowResults(true)}
            className="w-64 bg-transparent text-sm text-white placeholder-gray-500 outline-none"
          />
        </div>
        {/* Search results dropdown */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute left-0 top-full z-50 mt-2 w-80 rounded-lg border border-white/10 bg-dark-800 p-2 shadow-xl">
            {searchResults.map((result, i) => (
              <div
                key={i}
                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-white/5"
              >
                <span
                  className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                    result.type === 'candidate'
                      ? 'bg-neon-blue/20 text-neon-blue'
                      : 'bg-neon-purple/20 text-neon-purple'
                  }`}
                >
                  {result.type === 'candidate' ? '候选人' : '岗位'}
                </span>
                <div>
                  <div className="text-sm text-white">{result.name}</div>
                  <div className="text-xs text-gray-500">{result.detail}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: User info */}
      <div className="flex items-center gap-4">
        <span className="text-xs text-gray-500">{role ? { hr_admin: 'HR管理员', interviewer: '面试官', department_head: '部门负责人', employee: '员工' }[role] : ''}</span>
        <button className="relative text-gray-400 transition-colors hover:text-white">
          <Bell className="h-5 w-5" />
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-neon-red" />
        </button>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-neon-blue to-neon-purple text-xs font-medium text-white">
          {username?.charAt(0) ?? 'U'}
        </div>
      </div>
    </div>
  )
}
