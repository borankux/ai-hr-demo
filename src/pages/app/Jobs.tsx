import { useRef, useState, useCallback } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  Plus,
  Eye,
  Briefcase,
  Users,
  Bot,
  Save,
  X,
  MapPin,
  Building2,
  UserCircle,
  Hash,
  FileText,
  Sparkles,
  ChevronRight,
  Clock,
  Target,
} from 'lucide-react'
import { useGsapPageEnter } from '@/hooks/useGsapPageEnter'
import GlassCard from '@/components/ui/GlassCard'
import NeonButton from '@/components/ui/NeonButton'
import GlowBadge from '@/components/ui/GlowBadge'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import Drawer from '@/components/ui/Drawer'
import AIStreamingText from '@/components/ui/AIStreamingText'
import jobs from '@/data/jobs'
import candidates from '@/data/candidates'
import type { Job } from '@/types'
import type { ColumnDef } from '@/components/ui/DataTable'

gsap.registerPlugin(useGSAP)

// --- Status config ---

const statusConfig: Record<string, { label: string; variant: 'blue' | 'green' | 'orange' | 'red' | 'purple' | 'cyan' }> = {
  draft: { label: '草稿', variant: 'gray' },
  active: { label: '招聘中', variant: 'green' },
  paused: { label: '已暂停', variant: 'orange' },
  closed: { label: '已关闭', variant: 'red' },
}

function getStatusBadge(status: string) {
  const config = statusConfig[status] || { label: status, variant: 'blue' as const }
  // Map gray fallback
  const variant = config.variant
  return <GlowBadge variant={variant}>{config.label}</GlowBadge>
}

// --- Mock JD template for AI generation ---

const mockJDs: Record<string, string> = {
  default: `## 岗位职责

1. 负责公司核心产品的研发工作，参与技术方案设计与评审
2. 根据产品需求完成高质量的设计、编码和测试工作
3. 参与系统架构优化，提升系统性能和稳定性
4. 编写和维护技术文档，参与代码评审
5. 与产品、设计、测试团队紧密协作，确保项目按时交付

## 任职要求

1. 本科及以上学历，计算机相关专业优先
2. 3年以上相关工作经验，有大型项目经验者优先
3. 良好的沟通能力和团队协作精神
4. 具备较强的问题分析和解决能力
5. 有持续学习意愿，关注行业技术发展趋势

## 加分项

- 有知名互联网公司工作经历
- 有开源项目贡献经历
- 有技术博客或社区活跃记录

## 福利待遇

- 有竞争力的薪资 + 年终奖金
- 五险一金 + 补充商业保险
- 弹性工作制，远程办公支持
- 年度体检、团建活动、学习基金`,
}

// --- Page Component ---

export default function JobsPage() {
  const pageRef = useRef<HTMLDivElement>(null)
  useGsapPageEnter(pageRef)

  // State
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedJD, setGeneratedJD] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    department: '技术部',
    headcount: 1,
    description: '',
  })

  // View job detail in drawer
  const handleViewDetail = useCallback((job: Job) => {
    setSelectedJob(job)
    setDrawerOpen(true)
  }, [])

  // Close drawer
  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false)
    setTimeout(() => setSelectedJob(null), 400)
  }, [])

  // Open create modal
  const handleOpenCreate = useCallback(() => {
    setFormData({ title: '', department: '技术部', headcount: 1, description: '' })
    setGeneratedJD('')
    setIsGenerating(false)
    setModalOpen(true)
  }, [])

  // AI generate JD
  const handleGenerateJD = useCallback(() => {
    if (isGenerating) return
    setIsGenerating(true)
    setGeneratedJD('')
    // Simulate async JD generation
    setTimeout(() => {
      const jd = mockJDs.default
      setGeneratedJD(jd)
    }, 300)
  }, [isGenerating])

  // Save new job (mock)
  const handleSave = useCallback(() => {
    setModalOpen(false)
    setIsGenerating(false)
  }, [])

  // Related candidates for the selected job
  const relatedCandidates = selectedJob
    ? candidates.filter((c) => c.targetJobId === selectedJob.id)
    : []

  // Interview flow config (mock)
  const interviewFlow = selectedJob
    ? [
        { step: 1, label: 'HR 初筛', duration: '30分钟' },
        { step: 2, label: '技术一面', duration: '60分钟' },
        { step: 3, label: '技术二面', duration: '60分钟' },
        { step: 4, label: 'HR 终面', duration: '30分钟' },
      ]
    : []

  // Table columns
  const columns: ColumnDef<Job>[] = [
    {
      key: 'title',
      title: '岗位名称',
      render: (value) => (
        <div className="flex items-center gap-2">
          <Briefcase size={14} className="text-blue-400 flex-shrink-0" />
          <span className="font-medium text-white">{String(value)}</span>
        </div>
      ),
    },
    {
      key: 'department',
      title: '部门',
      render: (value) => (
        <span className="flex items-center gap-1.5">
          <Building2 size={12} className="text-gray-500" />
          {String(value)}
        </span>
      ),
    },
    {
      key: 'hiringManager',
      title: '招聘负责人',
      render: (value) => (
        <span className="flex items-center gap-1.5">
          <UserCircle size={12} className="text-gray-500" />
          {String(value)}
        </span>
      ),
    },
    {
      key: 'headcount',
      title: '招聘人数',
      render: (value) => (
        <span className="flex items-center gap-1.5">
          <Hash size={12} className="text-gray-500" />
          {String(value)} 人
        </span>
      ),
    },
    {
      key: 'currentCandidates',
      title: '候选人数',
      render: (value) => (
        <span className="flex items-center gap-1.5">
          <Users size={12} className="text-gray-500" />
          {String(value)} 人
        </span>
      ),
    },
    {
      key: 'status',
      title: '状态',
      render: (value) => getStatusBadge(String(value)),
    },
    {
      key: 'id',
      title: '操作',
      render: (_value, record) => (
        <button
          onClick={() => handleViewDetail(record as unknown as Job)}
          className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors group"
        >
          <Eye size={12} />
          查看详情
          <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      ),
    },
  ]

  return (
    <div ref={pageRef} className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* ==================== Section 1: Header ==================== */}
      <section className="page-enter-item flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">岗位管理</h1>
          <p className="mt-1 text-sm text-gray-400">管理所有招聘岗位</p>
        </div>
        <NeonButton variant="primary" onClick={handleOpenCreate}>
          <Plus size={16} />
          新建岗位
        </NeonButton>
      </section>

      {/* ==================== Section 2: Job Table ==================== */}
      <section className="page-enter-item">
        <GlassCard className="p-0 overflow-hidden">
          <DataTable columns={columns} data={jobs as unknown as Record<string, unknown>[]} />
        </GlassCard>
      </section>

      {/* ==================== Drawer: Job Detail ==================== */}
      <Drawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        title={selectedJob?.title || '岗位详情'}
        width="560px"
      >
        {selectedJob && (
          <div className="space-y-6 pb-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <InfoItem icon={<Building2 size={14} />} label="部门" value={selectedJob.department} />
              <InfoItem icon={<UserCircle size={14} />} label="招聘负责人" value={selectedJob.hiringManager} />
              <InfoItem icon={<Hash size={14} />} label="招聘人数" value={`${selectedJob.headcount} 人`} />
              <InfoItem icon={<Users size={14} />} label="当前候选人" value={`${selectedJob.currentCandidates} 人`} />
              <InfoItem icon={<Clock size={14} />} label="创建时间" value={selectedJob.createdAt} />
              <InfoItem icon={<Target size={14} />} label="状态">
                {getStatusBadge(selectedJob.status)}
              </InfoItem>
            </div>

            {/* Divider */}
            <div className="border-t border-white/10" />

            {/* JD Content */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-1.5">
                <FileText size={14} className="text-blue-400" />
                岗位描述
              </h4>
              <p className="text-sm text-gray-300 leading-relaxed">{selectedJob.description}</p>
            </div>

            {/* Requirements */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-1.5">
                <Sparkles size={14} className="text-purple-400" />
                技能要求
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedJob.requirements.map((req, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs bg-white/[0.06] text-gray-300 border border-white/5"
                  >
                    {req}
                  </span>
                ))}
              </div>
            </div>

            {/* Interview Flow */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-1.5">
                <MapPin size={14} className="text-green-400" />
                面试流程
              </h4>
              <div className="relative pl-6 space-y-3">
                {/* Vertical line */}
                <div className="absolute left-2 top-1 bottom-1 w-px bg-gradient-to-b from-green-500/50 to-transparent" />
                {interviewFlow.map((step) => (
                  <div key={step.step} className="relative flex items-center gap-3">
                    <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-green-500 ring-2 ring-[#1a1b23]" />
                    <span className="text-sm text-gray-300">
                      第{step.step}轮: {step.label}
                    </span>
                    <span className="text-xs text-gray-500">({step.duration})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Related Candidates */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-1.5">
                <Users size={14} className="text-cyan-400" />
                关联候选人 ({relatedCandidates.length})
              </h4>
              {relatedCandidates.length > 0 ? (
                <div className="space-y-2">
                  {relatedCandidates.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.03] border border-white/5"
                    >
                      <span className="text-sm text-gray-300">{c.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{c.stage}</span>
                        <span className="text-xs text-blue-400 font-medium">{c.matchScore}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500">暂无关联候选人</p>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* ==================== Modal: Create Job ==================== */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="新建岗位" size="lg">
        <div className="space-y-5">
          {/* Form Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-gray-400 mb-1.5">岗位名称</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                placeholder="例如：高级前端工程师"
                className="w-full px-3 py-2 rounded-lg bg-white/[0.06] border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-gray-400 mb-1.5">部门</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData((p) => ({ ...p, department: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.06] border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all appearance-none cursor-pointer"
              >
                <option value="技术部" className="bg-[#1a1b23]">技术部</option>
                <option value="产品部" className="bg-[#1a1b23]">产品部</option>
                <option value="设计部" className="bg-[#1a1b23]">设计部</option>
                <option value="数据部" className="bg-[#1a1b23]">数据部</option>
                <option value="市场部" className="bg-[#1a1b23]">市场部</option>
                <option value="运营部" className="bg-[#1a1b23]">运营部</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">招聘人数</label>
            <input
              type="number"
              min={1}
              value={formData.headcount}
              onChange={(e) => setFormData((p) => ({ ...p, headcount: Number(e.target.value) || 1 }))}
              className="w-32 px-3 py-2 rounded-lg bg-white/[0.06] border border-white/10 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">岗位描述</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              placeholder="请输入岗位的基本描述..."
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.06] border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all resize-none"
            />
          </div>

          {/* AI Generate JD */}
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300 flex items-center gap-1.5">
                <Bot size={14} className="text-blue-400" />
                AI 生成 JD
              </span>
              <NeonButton
                variant="secondary"
                size="sm"
                onClick={handleGenerateJD}
              >
                <Sparkles size={12} />
                {isGenerating ? '生成中...' : '开始生成'}
              </NeonButton>
            </div>
            {generatedJD && (
              <div className="mt-3 p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <AIStreamingText
                  text={generatedJD}
                  speed={15}
                  isStreaming={isGenerating}
                  onComplete={() => setIsGenerating(false)}
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <NeonButton variant="ghost" onClick={() => setModalOpen(false)}>
              <X size={14} />
              取消
            </NeonButton>
            <NeonButton variant="primary" onClick={handleSave}>
              <Save size={14} />
              保存岗位
            </NeonButton>
          </div>
        </div>
      </Modal>
    </div>
  )
}

// --- Helper Component ---

function InfoItem({
  icon,
  label,
  value,
  children,
}: {
  icon: React.ReactNode
  label: string
  value?: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-gray-500">{icon}</span>
      <div>
        <p className="text-[11px] text-gray-500">{label}</p>
        {children || <p className="text-sm text-gray-300">{value}</p>}
      </div>
    </div>
  )
}
