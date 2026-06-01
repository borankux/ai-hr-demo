import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import Drawer from '@/components/ui/Drawer'
import NeonButton from '@/components/ui/NeonButton'
import {
  Lock, Unlock, CheckCircle2, AlertTriangle, ArrowRight,
  MessageSquare, Shield, FileText, User, Calendar
} from 'lucide-react'
import employees from '@/data/employees'

gsap.registerPlugin(useGSAP)

interface OffboardingEmployee {
  id: string
  name: string
  department: string
  position: string
  reason: string
  handoverStatus: number
  permissionStatus: number
  lastDay: string
  riskLevel: 'low' | 'medium' | 'high'
}

const offboardingEmployees: OffboardingEmployee[] = [
  { id: 'emp-011', name: '吴明', department: '技术部', position: '后端工程师', reason: '个人发展', handoverStatus: 80, permissionStatus: 50, lastDay: '2026-06-15', riskLevel: 'low' },
  { id: 'emp-015', name: '马俊杰', department: '技术部', position: '测试工程师', reason: '合同到期', handoverStatus: 100, permissionStatus: 100, lastDay: '2026-02-20', riskLevel: 'low' },
]

const handoverItems = [
  { id: 'h1', text: '项目文档交接', done: true },
  { id: 'h2', text: '代码仓库权限转移', done: true },
  { id: 'h3', text: '进行中任务移交', done: false },
  { id: 'h4', text: '数据库/服务账号密码交接', done: true },
  { id: 'h5', text: '客户/供应商关系移交', done: false },
  { id: 'h6', text: '办公设备归还', done: false },
]

const permissionSystems = [
  { id: 'sys-1', name: '飞书', icon: '💬', locked: true },
  { id: 'sys-2', name: '企业邮箱', icon: '📧', locked: true },
  { id: 'sys-3', name: 'GitHub', icon: '🐙', locked: false },
  { id: 'sys-4', name: '服务器', icon: '🖥️', locked: false },
  { id: 'sys-5', name: '内部系统', icon: '🔐', locked: false },
  { id: 'sys-6', name: '数据库', icon: '🗄️', locked: false },
]

const interviewSummary = `离职面谈摘要 - 吴明

【离职原因】
个人发展，已拿到其他公司的高级工程师Offer，薪资涨幅约30%。

【工作评价】
在职期间表现良好，技术能力达标，团队协作顺畅。对后端微服务架构有深入理解。

【改进建议】
1. 技术团队薪资结构需要对标市场水平，避免因薪资原因导致人才流失
2. 建议建立更明确的技术晋升通道
3. 可考虑增加技术分享和外部培训机会

【保留可能性】
低。候选人已有明确的外部计划，且薪资差距较大。

【交接风险评估】
低风险。已提前安排交接，关键文档和代码已移交。`

export default function OffboardingPage() {
  const [selectedEmp, setSelectedEmp] = useState<string | null>(null)
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set(['h1', 'h2', 'h4']))
  const [lockedSystems, setLockedSystems] = useState<Set<string>>(new Set(['sys-1', 'sys-2']))
  const pageRef = useRef<HTMLDivElement>(null)
  const permRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Permission lock animation
  useGSAP(() => {
    if (!permRef.current) return
    const items = permRef.current.querySelectorAll('.perm-item')
    items.forEach((item, i) => {
      gsap.fromTo(item, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)', delay: i * 0.1 })
    })
  }, { scope: permRef, dependencies: [selectedEmp] })

  const toggleItem = (id: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSystem = (id: string) => {
    setLockedSystems(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader title="离职与权限" subtitle="管理离职流程、工作交接和权限回收" />
      </div>

      {/* Offboarding List */}
      <div className="page-enter-item mb-6">
        <h3 className="text-sm font-semibold text-white mb-3">离职流程</h3>
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['员工', '部门', '岗位', '离职原因', '交接状态', '权限回收', '最后工作日', '操作'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {offboardingEmployees.map(emp => (
                  <tr key={emp.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-xs font-medium">
                          {emp.name[0]}
                        </div>
                        <span className="text-gray-200">{emp.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{emp.department}</td>
                    <td className="px-4 py-3 text-gray-400">{emp.position}</td>
                    <td className="px-4 py-3 text-gray-400">{emp.reason}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-green-500/60" style={{ width: `${emp.handoverStatus}%` }} />
                        </div>
                        <span className="text-xs text-gray-400">{emp.handoverStatus}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-blue-500/60" style={{ width: `${emp.permissionStatus}%` }} />
                        </div>
                        <span className="text-xs text-gray-400">{emp.permissionStatus}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{emp.lastDay}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelectedEmp(emp.id)} className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1">
                        详情 <ArrowRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Detail Drawer */}
      <Drawer isOpen={!!selectedEmp} onClose={() => setSelectedEmp(null)} title="离职交接详情" width="600px">
        {selectedEmp && (() => {
          const emp = offboardingEmployees.find(e => e.id === selectedEmp)
          if (!emp) return null
          return (
            <div className="space-y-5">
              {/* Basic Info */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-lg font-bold">
                  {emp.name[0]}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">{emp.name}</h3>
                  <p className="text-sm text-gray-400">{emp.position} · {emp.department}</p>
                  <p className="text-xs text-gray-500 mt-0.5">最后工作日：{emp.lastDay}</p>
                </div>
              </div>

              {/* Handover Checklist */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs text-gray-400 flex items-center gap-2">
                    <FileText size={12} /> 工作交接清单
                  </p>
                  <span className="text-[10px] text-gray-500">{checkedItems.size}/{handoverItems.length}</span>
                </div>
                <div className="space-y-2">
                  {handoverItems.map(item => (
                    <label key={item.id} className="flex items-center gap-3 bg-white/[0.03] rounded-lg p-2.5 border border-white/5 cursor-pointer group">
                      <input type="checkbox" checked={checkedItems.has(item.id)} onChange={() => toggleItem(item.id)} className="sr-only" />
                      <div className={`w-5 h-5 rounded flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
                        checkedItems.has(item.id) ? 'bg-green-500/20 border border-green-500/50' : 'bg-white/[0.03] border border-white/10 group-hover:border-white/30'
                      }`}>
                        {checkedItems.has(item.id) && <CheckCircle2 size={12} className="text-green-400" />}
                      </div>
                      <span className={`text-sm transition-colors ${checkedItems.has(item.id) ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                        {item.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Permission Recovery */}
              <div>
                <p className="text-xs text-gray-400 mb-3 flex items-center gap-2">
                  <Shield size={12} /> 权限回收中心
                </p>
                <div ref={permRef} className="grid grid-cols-3 gap-2">
                  {permissionSystems.map(sys => (
                    <div
                      key={sys.id}
                      className={`perm-item flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                        lockedSystems.has(sys.id)
                          ? 'bg-red-500/10 border-red-500/30'
                          : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                      }`}
                      onClick={() => toggleSystem(sys.id)}
                    >
                      <span className="text-lg">{sys.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white">{sys.name}</p>
                        <p className={`text-[10px] ${lockedSystems.has(sys.id) ? 'text-red-400' : 'text-gray-500'}`}>
                          {lockedSystems.has(sys.id) ? '已锁定' : '未锁定'}
                        </p>
                      </div>
                      {lockedSystems.has(sys.id) ? (
                        <Lock size={12} className="text-red-400" />
                      ) : (
                        <Unlock size={12} className="text-gray-600" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Exit Interview Summary */}
              <div>
                <p className="text-xs text-gray-400 mb-3 flex items-center gap-2">
                  <MessageSquare size={12} /> 离职访谈摘要
                </p>
                <div className="bg-white/[0.03] rounded-xl p-4 border border-white/5">
                  <pre className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap font-sans">{interviewSummary}</pre>
                </div>
              </div>
            </div>
          )
        })()}
      </Drawer>
    </div>
  )
}
