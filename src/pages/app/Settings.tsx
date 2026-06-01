import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import NeonButton from '@/components/ui/NeonButton'
import {
  Settings as SettingsIcon, Bot, Link2, ShieldCheck,
  Building2, Users, ChevronRight, CheckCircle2, XCircle,
  Mail, Calendar, MessageSquare, Video, Globe, GitBranch,
  Save
} from 'lucide-react'

gsap.registerPlugin(useGSAP)

const tabs = [
  { key: 'system', label: '系统设置', icon: <SettingsIcon size={16} /> },
  { key: 'ai', label: 'AI设置', icon: <Bot size={16} /> },
  { key: 'integrations', label: '集成设置', icon: <Link2 size={16} /> },
  { key: 'compliance', label: '合规设置', icon: <ShieldCheck size={16} /> },
]

const roles = [
  { name: '超级管理员', users: 1, permissions: '全部权限' },
  { name: 'HR管理员', users: 3, permissions: '招聘、员工、考勤、绩效' },
  { name: '面试官', users: 8, permissions: '面试评价、候选人查看' },
  { name: '部门负责人', users: 5, permissions: '审批、团队绩效' },
  { name: '普通员工', users: 42, permissions: '查看个人信息、考勤打卡' },
]

const integrations = [
  { id: 'int-email', name: '企业邮箱', icon: <Mail size={20} />, connected: true, provider: '腾讯企业邮', desc: '邮件通知与简历自动解析' },
  { id: 'int-calendar', name: '日历集成', icon: <Calendar size={20} />, connected: true, provider: '飞书日历', desc: '面试时间自动同步' },
  { id: 'int-feishu', name: '飞书', icon: <MessageSquare size={20} />, connected: true, provider: '飞书开放平台', desc: '审批流、消息通知、组织架构同步' },
  { id: 'int-zoom', name: 'Zoom', icon: <Video size={20} />, connected: false, provider: 'Zoom API', desc: '面试视频会议自动创建' },
  { id: 'int-recruit', name: '招聘网站', icon: <Globe size={20} />, connected: false, provider: 'Boss直聘 / 猎聘', desc: '简历自动同步到候选人库' },
  { id: 'int-github', name: 'GitHub', icon: <GitBranch size={20} />, connected: false, provider: 'GitHub OAuth', desc: '代码贡献与离职权限管理' },
]

const automationLevels = [
  { level: 1, label: '辅助模式', desc: 'AI提供建议，所有操作需要人工确认' },
  { level: 2, label: '半自动模式', desc: 'AI自动执行常规操作，关键决策需要人工确认' },
  { level: 3, label: '全自动模式', desc: 'AI自动执行大部分操作，仅异常情况需人工介入' },
]

const agents = [
  { id: 'agent-screen', name: '简历筛选Agent', desc: '自动评估候选人简历，生成匹配度评分', enabled: true },
  { id: 'agent-interview', name: '面试助手Agent', desc: '生成面试问题，自动整理面评', enabled: true },
  { id: 'agent-onboard', name: '入职助手Agent', desc: '自动生成入职计划和任务清单', enabled: false },
  { id: 'agent-policy', name: '制度问答Agent', desc: '自动回答员工关于公司制度的提问', enabled: true },
  { id: 'agent-performance', name: '绩效分析Agent', desc: '自动汇总绩效数据，生成评语草稿', enabled: false },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('system')
  const [automationLevel, setAutomationLevel] = useState(1)
  const [agentStates, setAgentStates] = useState<Record<string, boolean>>(
    Object.fromEntries(agents.map(a => [a.id, a.enabled]))
  )
  const [aiModel, setAiModel] = useState('gpt-4o')
  const [complianceSettings, setComplianceSettings] = useState({
    retentionDays: 365,
    recordingNotice: true,
    aiLogging: true,
  })
  const pageRef = useRef<HTMLDivElement>(null)
  const tabContentRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Tab switch smooth height transition
  useGSAP(() => {
    if (!tabContentRef.current) return
    gsap.fromTo(
      tabContentRef.current,
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }
    )
  }, { scope: tabContentRef, dependencies: [activeTab] })

  const toggleAgent = (id: string) => {
    setAgentStates(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader title="设置" subtitle="系统配置、AI参数、集成管理和合规设置" />
      </div>

      {/* Tab Navigation */}
      <div className="page-enter-item flex gap-2 mb-6">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
              activeTab === tab.key
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                : 'bg-white/[0.03] text-gray-400 border border-white/5 hover:bg-white/[0.06]'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div ref={tabContentRef} className="flex-1">
        {/* System Settings */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <GlassCard className="p-5">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <Building2 size={16} className="text-blue-400" /> 公司信息
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">公司名称</label>
                  <input defaultValue="智联未来科技有限公司" className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">行业</label>
                  <input defaultValue="互联网/SaaS" className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">公司规模</label>
                  <select className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50">
                    <option>50-100人</option>
                    <option>100-200人</option>
                    <option>200-500人</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">管理员邮箱</label>
                  <input defaultValue="hr@zhilian-tech.com" className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <NeonButton size="sm"><Save size={14} /> 保存</NeonButton>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <Users size={16} className="text-blue-400" /> 角色权限
              </h3>
              <div className="space-y-2">
                {roles.map(role => (
                  <div key={role.name} className="flex items-center justify-between bg-white/[0.03] rounded-lg p-3 border border-white/5 hover:bg-white/[0.05] transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 text-xs font-bold">
                        {role.users}
                      </div>
                      <div>
                        <p className="text-sm text-white">{role.name}</p>
                        <p className="text-[10px] text-gray-500">{role.permissions}</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-gray-600" />
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        )}

        {/* AI Settings */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <GlassCard className="p-5">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <Bot size={16} className="text-purple-400" /> AI模型配置
              </h3>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">选择AI模型</label>
                <select
                  value={aiModel}
                  onChange={e => setAiModel(e.target.value)}
                  className="w-full max-w-xs bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50"
                >
                  <option value="gpt-4o">GPT-4o (推荐)</option>
                  <option value="gpt-4o-mini">GPT-4o Mini (经济)</option>
                  <option value="claude-3.5">Claude 3.5 Sonnet</option>
                  <option value="qwen-max">通义千问 Max</option>
                </select>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Agent开关</h3>
              <div className="space-y-3">
                {agents.map(agent => (
                  <div key={agent.id} className="flex items-center justify-between bg-white/[0.03] rounded-lg p-3 border border-white/5">
                    <div>
                      <p className="text-sm text-white">{agent.name}</p>
                      <p className="text-[10px] text-gray-500">{agent.desc}</p>
                    </div>
                    <button
                      onClick={() => toggleAgent(agent.id)}
                      className={`relative w-12 h-6 rounded-full transition-all duration-500 ${
                        agentStates[agent.id] ? 'bg-blue-500' : 'bg-white/10'
                      }`}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-lg transition-transform duration-500 ${
                        agentStates[agent.id] ? 'translate-x-6.5' : 'translate-x-0.5'
                      }`} style={{ transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
                    </button>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="text-sm font-semibold text-white mb-4">自动化级别</h3>
              <div className="flex items-center gap-3">
                {automationLevels.map(level => (
                  <button
                    key={level.level}
                    onClick={() => setAutomationLevel(level.level)}
                    className={`flex-1 p-4 rounded-xl text-center transition-all duration-300 ${
                      automationLevel === level.level
                        ? 'bg-blue-500/15 border-2 border-blue-500/50 shadow-[0_0_16px_rgba(59,130,246,0.2)]'
                        : 'bg-white/[0.03] border border-white/10 hover:bg-white/[0.06]'
                    }`}
                  >
                    <p className="text-lg font-bold text-white">{level.level}</p>
                    <p className="text-xs text-white mt-1">{level.label}</p>
                    <p className="text-[10px] text-gray-500 mt-1">{level.desc}</p>
                  </button>
                ))}
              </div>
            </GlassCard>
          </div>
        )}

        {/* Integration Settings */}
        {activeTab === 'integrations' && (
          <div>
            <div className="grid grid-cols-3 gap-4">
              {integrations.map(int => (
                <GlassCard key={int.id} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        int.connected ? 'bg-green-500/20 text-green-400' : 'bg-white/[0.05] text-gray-400'
                      }`}>
                        {int.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{int.name}</p>
                        <p className="text-[10px] text-gray-500">{int.provider}</p>
                      </div>
                    </div>
                    {int.connected ? (
                      <GlowBadge variant="green" size="sm">
                        <CheckCircle2 size={10} /> 已连接
                      </GlowBadge>
                    ) : (
                      <GlowBadge variant="orange" size="sm">
                        <XCircle size={10} /> 未连接
                      </GlowBadge>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mb-3">{int.desc}</p>
                  <NeonButton size="sm" variant={int.connected ? 'ghost' : 'secondary'} className="w-full">
                    {int.connected ? '管理连接' : '立即连接'}
                  </NeonButton>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

        {/* Compliance Settings */}
        {activeTab === 'compliance' && (
          <div className="space-y-6">
            <GlassCard className="p-5">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <ShieldCheck size={16} className="text-green-400" /> 合规配置
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">数据保留周期（天）</label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min={90}
                      max={730}
                      value={complianceSettings.retentionDays}
                      onChange={e => setComplianceSettings(prev => ({ ...prev, retentionDays: Number(e.target.value) }))}
                      className="flex-1 accent-blue-500"
                    />
                    <span className="text-sm text-white font-medium w-16 text-right">{complianceSettings.retentionDays}天</span>
                  </div>
                  <p className="text-[10px] text-gray-600 mt-1">超过保留期的数据将自动归档并匿名化处理</p>
                </div>

                <div className="flex items-center justify-between bg-white/[0.03] rounded-lg p-3 border border-white/5">
                  <div>
                    <p className="text-sm text-white">面试录音告知</p>
                    <p className="text-[10px] text-gray-500">面试开始前自动向候选人发送录音告知通知</p>
                  </div>
                  <button
                    onClick={() => setComplianceSettings(prev => ({ ...prev, recordingNotice: !prev.recordingNotice }))}
                    className={`relative w-12 h-6 rounded-full transition-all duration-500 ${
                      complianceSettings.recordingNotice ? 'bg-green-500' : 'bg-white/10'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-lg transition-transform duration-500 ${
                      complianceSettings.recordingNotice ? 'translate-x-6.5' : 'translate-x-0.5'
                    }`} style={{ transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
                  </button>
                </div>

                <div className="flex items-center justify-between bg-white/[0.03] rounded-lg p-3 border border-white/5">
                  <div>
                    <p className="text-sm text-white">AI决策留痕</p>
                    <p className="text-[10px] text-gray-500">记录所有AI辅助决策的输入、输出和中间过程</p>
                  </div>
                  <button
                    onClick={() => setComplianceSettings(prev => ({ ...prev, aiLogging: !prev.aiLogging }))}
                    className={`relative w-12 h-6 rounded-full transition-all duration-500 ${
                      complianceSettings.aiLogging ? 'bg-green-500' : 'bg-white/10'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-lg transition-transform duration-500 ${
                      complianceSettings.aiLogging ? 'translate-x-6.5' : 'translate-x-0.5'
                    }`} style={{ transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
                  </button>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <NeonButton size="sm"><Save size={14} /> 保存设置</NeonButton>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  )
}
