import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import Drawer from '@/components/ui/Drawer'
import { User, Building2, Calendar, ArrowRight, Briefcase, Users, Phone, Mail } from 'lucide-react'
import employees from '@/data/employees'

gsap.registerPlugin(useGSAP)

const statusMap: Record<string, { label: string; variant: 'green' | 'orange' | 'red' }> = {
  probation: { label: '试用期', variant: 'orange' },
  active: { label: '在职', variant: 'green' },
  resigned: { label: '已离职', variant: 'red' },
}

const lifecycleStages = [
  { key: 'hire', label: '入职', date: '入职日', icon: '📋' },
  { key: 'probation', label: '试用期', date: '3个月', icon: '🔄' },
  { key: 'confirm', label: '转正', date: '转正日', icon: '✅' },
  { key: 'growth', label: '成长', date: '持续', icon: '📈' },
  { key: 'transfer', label: '调岗', date: '视情况', icon: '↔️' },
  { key: 'leave', label: '离职', date: '—', icon: '👋' },
]

const orgRelations = [
  { type: '直属上级', name: '赵工', role: '技术总监' },
  { type: '部门同事', name: '刘思远', role: '后端工程师' },
  { type: '部门同事', name: '孙浩', role: '前端工程师' },
  { type: 'HR对接', name: '黄丽萍', role: 'HR专员' },
]

export default function EmployeesPage() {
  const [selectedEmp, setSelectedEmp] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const pageRef = useRef<HTMLDivElement>(null)
  const lifecycleRef = useRef<HTMLDivElement>(null)
  const orgRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Lifecycle timeline draw animation
  useGSAP(() => {
    if (!lifecycleRef.current) return
    const nodes = lifecycleRef.current.querySelectorAll('.lifecycle-node')
    const lines = lifecycleRef.current.querySelectorAll('.lifecycle-line')
    gsap.fromTo(nodes, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, stagger: 0.15, duration: 0.4, ease: 'back.out(1.4)' })
    gsap.fromTo(lines, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, stagger: 0.15, duration: 0.3, ease: 'power2.out', delay: 0.1 })
  }, { scope: lifecycleRef, dependencies: [selectedEmp] })

  // Org relations stagger
  useGSAP(() => {
    if (!orgRef.current) return
    const items = orgRef.current.querySelectorAll('.org-node')
    gsap.fromTo(items, { autoAlpha: 0, x: -15 }, { autoAlpha: 1, x: 0, stagger: 0.1, duration: 0.35, ease: 'power2.out' })
  }, { scope: orgRef, dependencies: [selectedEmp] })

  const filteredEmployees = filterStatus === 'all'
    ? employees
    : employees.filter(e => e.status === filterStatus)

  const selectedEmployee = employees.find(e => e.id === selectedEmp)
  // Compute lifecycle stage index based on employee data
  const getLifecycleStage = (emp: typeof employees[0]) => {
    if (emp.status === 'resigned') return 5
    if (emp.status === 'probation') return 1
    // Active employees that have been here longer are in growth stage
    const hireDate = new Date(emp.hireDate)
    const now = new Date()
    const months = (now.getTime() - hireDate.getTime()) / (1000 * 60 * 60 * 24 * 30)
    if (months < 6) return 3
    return 3 // growth
  }

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader title="员工档案" subtitle="管理员工信息、组织关系和职业生命周期" />
      </div>

      {/* Filters */}
      <div className="page-enter-item flex gap-2 mb-4">
        {[
          { key: 'all', label: '全部' },
          { key: 'active', label: '在职' },
          { key: 'probation', label: '试用期' },
          { key: 'resigned', label: '已离职' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilterStatus(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
              filterStatus === f.key
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                : 'bg-white/[0.03] text-gray-400 border border-white/5 hover:bg-white/[0.06]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Employee List */}
      <div className="page-enter-item flex-1">
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['姓名', '部门', '岗位', '入职时间', '合同到期', '状态', '操作'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map(emp => {
                  const statusInfo = statusMap[emp.status]
                  return (
                    <tr key={emp.id} className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer" onClick={() => setSelectedEmp(emp.id)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-medium">
                            {emp.name[0]}
                          </div>
                          <span className="text-gray-200">{emp.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400">{emp.department}</td>
                      <td className="px-4 py-3 text-gray-400">{emp.position}</td>
                      <td className="px-4 py-3 text-gray-400">{emp.hireDate}</td>
                      <td className="px-4 py-3 text-gray-400">{emp.contractEnd}</td>
                      <td className="px-4 py-3"><GlowBadge variant={statusInfo.variant} size="sm">{statusInfo.label}</GlowBadge></td>
                      <td className="px-4 py-3">
                        <span className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1">
                          详情 <ArrowRight size={12} />
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Employee Detail Drawer */}
      <Drawer isOpen={!!selectedEmp} onClose={() => setSelectedEmp(null)} title="员工详情" width="560px">
        {selectedEmployee && (
          <div className="space-y-5">
            {/* Basic Info */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                {selectedEmployee.name[0]}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">{selectedEmployee.name}</h3>
                <p className="text-sm text-gray-400">{selectedEmployee.position} · {selectedEmployee.department}</p>
                <GlowBadge variant={statusMap[selectedEmployee.status].variant} size="sm" className="mt-1">
                  {statusMap[selectedEmployee.status].label}
                </GlowBadge>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Building2 size={12} className="text-gray-500" />
                  <span className="text-xs text-gray-500">部门</span>
                </div>
                <p className="text-sm text-white">{selectedEmployee.department}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Briefcase size={12} className="text-gray-500" />
                  <span className="text-xs text-gray-500">岗位</span>
                </div>
                <p className="text-sm text-white">{selectedEmployee.position}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar size={12} className="text-gray-500" />
                  <span className="text-xs text-gray-500">入职日期</span>
                </div>
                <p className="text-sm text-white">{selectedEmployee.hireDate}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar size={12} className="text-gray-500" />
                  <span className="text-xs text-gray-500">合同到期</span>
                </div>
                <p className="text-sm text-white">{selectedEmployee.contractEnd}</p>
              </div>
            </div>

            {/* Contract Info */}
            <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <User size={12} className="text-gray-500" />
                <span className="text-xs text-gray-500">直属上级</span>
              </div>
              <p className="text-sm text-white">{selectedEmployee.manager}</p>
            </div>

            {/* Lifecycle Timeline */}
            <div>
              <p className="text-xs text-gray-400 mb-3">员工生命周期</p>
              <div ref={lifecycleRef} className="flex items-center">
                {lifecycleStages.map((stage, i) => {
                  const currentStage = getLifecycleStage(selectedEmployee)
                  const isActive = i <= currentStage
                  const isCurrent = i === currentStage
                  return (
                    <div key={stage.key} className="flex items-center flex-1">
                      <div className="flex flex-col items-center">
                        <div className={`lifecycle-node w-9 h-9 rounded-full flex items-center justify-center text-sm transition-all ${
                          isActive
                            ? isCurrent
                              ? 'bg-blue-500/20 border-2 border-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.4)]'
                              : 'bg-blue-500/10 border border-blue-500/30'
                            : 'bg-white/[0.03] border border-white/10'
                        }`}>
                          {stage.icon}
                        </div>
                        <p className={`text-[10px] mt-1 ${isActive ? 'text-white' : 'text-gray-600'}`}>{stage.label}</p>
                      </div>
                      {i < lifecycleStages.length - 1 && (
                        <div className={`lifecycle-line flex-1 h-0.5 ${i < currentStage ? 'bg-blue-500/40' : 'bg-white/10'}`} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Org Relations */}
            <div>
              <p className="text-xs text-gray-400 mb-3">组织关系</p>
              <div ref={orgRef} className="space-y-2">
                {orgRelations.map((rel, i) => (
                  <div key={i} className="org-node flex items-center gap-3 bg-white/[0.03] rounded-lg p-2.5 border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white text-xs font-medium">
                      {rel.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-white">{rel.name}</p>
                      <p className="text-[10px] text-gray-500">{rel.role}</p>
                    </div>
                    <GlowBadge variant="purple" size="sm">{rel.type}</GlowBadge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
