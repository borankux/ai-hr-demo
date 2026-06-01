import { useState, useRef, useCallback } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  Upload,
  Sparkles,
  RotateCcw,
  Eye,
  FileText,
  CheckCircle,
  GraduationCap,
  Briefcase,
  Tags,
  MessageSquare,
  Lightbulb,
} from 'lucide-react'
import candidates from '@/data/candidates'
import jobs from '@/data/jobs'
import interviews from '@/data/interviews'
import type { Candidate, CandidateStage, RiskLevel } from '@/types'
import {
  GlassCard,
  NeonButton,
  GlowBadge,
  DataTable,
  Drawer,
  Modal,
  ProgressRing,
} from '@/components/ui'
import type { ColumnDef } from '@/components/ui/DataTable'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP)

// --- Constants ---

const STAGE_OPTIONS: { value: CandidateStage | ''; label: string }[] = [
  { value: '', label: '全部阶段' },
  { value: 'new_resume', label: '新简历' },
  { value: 'ai_screening', label: 'AI 初筛' },
  { value: 'hr_screening', label: 'HR 筛选' },
  { value: 'tech_interview', label: '技术面试' },
  { value: 'second_interview', label: '二面' },
  { value: 'offer', label: 'Offer' },
  { value: 'onboarded', label: '已入职' },
  { value: 'rejected', label: '已淘汰' },
  { value: 'talent_pool', label: '人才库' },
]

const RISK_OPTIONS: { value: RiskLevel | ''; label: string }[] = [
  { value: '', label: '全部风险' },
  { value: 'low', label: '低风险' },
  { value: 'medium', label: '中风险' },
  { value: 'high', label: '高风险' },
]

const SOURCE_OPTIONS = [
  { value: '', label: '全部来源' },
  { value: '猎头', label: '猎头' },
  { value: 'Boss直聘', label: 'Boss直聘' },
  { value: '内部推荐', label: '内部推荐' },
  { value: 'LinkedIn', label: 'LinkedIn' },
  { value: '官网投递', label: '官网投递' },
]

const ALL_TAGS = Array.from(new Set(candidates.flatMap((c) => c.tags)))

const STAGE_LABEL_MAP: Record<CandidateStage, string> = {
  new_resume: '新简历',
  ai_screening: 'AI 初筛',
  hr_screening: 'HR 筛选',
  tech_interview: '技术面试',
  second_interview: '二面',
  offer: 'Offer',
  onboarded: '已入职',
  rejected: '已淘汰',
  talent_pool: '人才库',
}

const RISK_VARIANT_MAP: Record<RiskLevel, 'green' | 'orange' | 'red'> = {
  low: 'green',
  medium: 'orange',
  high: 'red',
}

const RISK_LABEL_MAP: Record<RiskLevel, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
}

// --- Helpers ---

function getMatchColor(score: number): string {
  if (score >= 85) return 'text-green-400'
  if (score >= 70) return 'text-blue-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-red-400'
}

function getJobTitle(jobId: string): string {
  return jobs.find((j) => j.id === jobId)?.title ?? '未知岗位'
}

// --- Upload File type ---

interface UploadFile {
  name: string
  progress: number
  done: boolean
}

// --- Component ---

export default function CandidatesPage() {
  const prefersReduced = usePrefersReducedMotion()

  // Page container ref
  const pageRef = useRef<HTMLDivElement>(null)

  // Filter states
  const [filterJob, setFilterJob] = useState('')
  const [filterStage, setFilterStage] = useState<CandidateStage | ''>('')
  const [filterMinScore, setFilterMinScore] = useState<number>(0)
  const [filterMaxScore, setFilterMaxScore] = useState<number>(100)
  const [filterRisk, setFilterRisk] = useState<RiskLevel | ''>('')
  const [filterSource, setFilterSource] = useState('')
  const [filterTag, setFilterTag] = useState('')

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [activeTab, setActiveTab] = useState<'profile' | 'match' | 'comm'>('profile')

  // Import modal state
  const [importOpen, setImportOpen] = useState(false)
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [importDone, setImportDone] = useState(false)

  // Profile section refs for stagger
  const profileSectionsRef = useRef<HTMLDivElement>(null)

  // Page enter animation
  useGSAP(
    () => {
      if (!pageRef.current || prefersReduced) return
      const items = pageRef.current.querySelectorAll('.page-enter-item')
      gsap.from(items, {
        y: 25,
        autoAlpha: 0,
        stagger: 0.07,
        duration: 0.5,
        ease: 'power2.out',
      })
    },
    { scope: pageRef, dependencies: [prefersReduced] }
  )

  // Profile stagger when drawer opens
  useGSAP(
    () => {
      if (!profileSectionsRef.current || !drawerOpen || prefersReduced) return
      const sections = profileSectionsRef.current.querySelectorAll('.profile-section')
      gsap.fromTo(
        sections,
        { y: 20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, stagger: 0.1, duration: 0.4, ease: 'power2.out', delay: 0.3 }
      )
    },
    { scope: profileSectionsRef, dependencies: [drawerOpen, activeTab, prefersReduced] }
  )

  // --- Filtering ---

  const filteredCandidates = candidates.filter((c) => {
    if (filterJob && c.targetJobId !== filterJob) return false
    if (filterStage && c.stage !== filterStage) return false
    if (c.matchScore < filterMinScore || c.matchScore > filterMaxScore) return false
    if (filterRisk && c.riskLevel !== filterRisk) return false
    if (filterSource && c.source !== filterSource) return false
    if (filterTag && !c.tags.includes(filterTag)) return false
    return true
  })

  const resetFilters = useCallback(() => {
    setFilterJob('')
    setFilterStage('')
    setFilterMinScore(0)
    setFilterMaxScore(100)
    setFilterRisk('')
    setFilterSource('')
    setFilterTag('')
  }, [])

  // --- Drawer ---

  const openDetail = useCallback((c: Candidate) => {
    setSelectedCandidate(c)
    setDrawerOpen(true)
    setActiveTab('profile')
  }, [])

  const closeDetail = useCallback(() => {
    setDrawerOpen(false)
  }, [])

  // --- Import Logic ---

  const startImport = useCallback(() => {
    setImportOpen(true)
    setImportDone(false)
    setUploadFiles([
      { name: '张明远_高级前端工程师.pdf', progress: 0, done: false },
      { name: '刘思琪_前端开发.pdf', progress: 0, done: false },
      { name: '陈浩然_后端开发.pdf', progress: 0, done: false },
    ])
  }, [])

  // Animate progress bars when modal opens
  useGSAP(
    () => {
      if (!importOpen || importDone) return
      const bars = document.querySelectorAll('.upload-progress-bar')
      if (bars.length === 0) return

      const durations = [1.5, 2.0, 1.8]
      const delays = [0, 0.3, 0.6]

      bars.forEach((bar, i) => {
        gsap.fromTo(
          bar,
          { width: '0%' },
          {
            width: '100%',
            duration: durations[i],
            delay: delays[i],
            ease: 'power2.out',
            onComplete: () => {
              setUploadFiles((prev) =>
                prev.map((f, idx) => (idx === i ? { ...f, progress: 100, done: true } : f))
              )
            },
          }
        )
      })

      // Show completion after all done
      const totalDelay = Math.max(...durations.map((d, i) => d + delays[i])) + 0.3
      gsap.delayedCall(totalDelay, () => setImportDone(true))
    },
    { dependencies: [importOpen, importDone], scope: pageRef }
  )

  // --- Table columns ---

  const columns: ColumnDef<Candidate>[] = [
    {
      key: 'name',
      title: '姓名',
      render: (val) => <span className="font-medium text-white">{String(val)}</span>,
    },
    {
      key: 'targetJobId',
      title: '目标岗位',
      render: (val) => <span className="text-gray-300">{getJobTitle(String(val))}</span>,
    },
    {
      key: 'stage',
      title: '当前阶段',
      render: (val) => {
        const stage = val as CandidateStage
        const variantMap: Record<string, 'blue' | 'purple' | 'cyan' | 'green' | 'orange' | 'red'> = {
          new_resume: 'blue',
          ai_screening: 'purple',
          hr_screening: 'cyan',
          tech_interview: 'green',
          second_interview: 'green',
          offer: 'green',
          onboarded: 'green',
          rejected: 'red',
          talent_pool: 'orange',
        }
        return <GlowBadge variant={variantMap[stage] ?? 'blue'}>{STAGE_LABEL_MAP[stage]}</GlowBadge>
      },
    },
    {
      key: 'matchScore',
      title: '匹配分',
      render: (val) => {
        const score = val as number
        return <span className={`font-bold ${getMatchColor(score)}`}>{score}</span>
      },
    },
    {
      key: 'riskLevel',
      title: '风险等级',
      render: (val) => {
        const risk = val as RiskLevel
        return <GlowBadge variant={RISK_VARIANT_MAP[risk]}>{RISK_LABEL_MAP[risk]}</GlowBadge>
      },
    },
    {
      key: 'lastCommunicationTime',
      title: '最近沟通',
      render: (val) => <span className="text-gray-400 text-xs">{String(val).slice(5, 16)}</span>,
    },
    {
      key: 'source',
      title: '来源',
      render: (val) => <span className="text-gray-300">{String(val)}</span>,
    },
    {
      key: 'tags',
      title: '标签',
      render: (val) => {
        const tags = val as string[]
        if (!tags || tags.length === 0) return <span className="text-gray-600">-</span>
        return (
          <div className="flex gap-1 flex-wrap">
            {tags.map((t) => (
              <GlowBadge key={t} variant="purple" size="sm">
                {t}
              </GlowBadge>
            ))}
          </div>
        )
      },
    },
    {
      key: 'id',
      title: '操作',
      render: (_val, record) => (
        <button
          onClick={() => openDetail(record as unknown as Candidate)}
          className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs transition-colors"
        >
          <Eye size={14} />
          查看详情
        </button>
      ),
    },
  ]

  // --- Communication data for selected candidate ---

  const candidateInterviews = selectedCandidate
    ? interviews.filter((int) => int.candidateId === selectedCandidate.id)
    : []

  // --- Render ---

  return (
    <div ref={pageRef} className="p-6 space-y-6 min-h-screen">
      {/* Page Header */}
      <div className="page-enter-item flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">简历与候选人</h1>
        <div className="flex gap-3">
          <NeonButton variant="secondary" size="sm" onClick={startImport}>
            <Upload size={16} />
            导入简历
          </NeonButton>
          <NeonButton variant="primary" size="sm">
            <Sparkles size={16} />
            AI 批量初筛
          </NeonButton>
        </div>
      </div>

      {/* Filter Bar */}
      <GlassCard className="page-enter-item p-4 sticky top-0 z-10">
        <div className="flex flex-wrap items-center gap-3">
          {/* Job filter */}
          <select
            value={filterJob}
            onChange={(e) => setFilterJob(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 min-w-[140px]"
          >
            <option value="">全部岗位</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          {/* Stage filter */}
          <select
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value as CandidateStage | '')}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 min-w-[120px]"
          >
            {STAGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          {/* Score range */}
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>匹配分</span>
            <input
              type="number"
              value={filterMinScore}
              onChange={(e) => setFilterMinScore(Number(e.target.value))}
              className="w-14 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 text-center"
              min={0}
              max={100}
            />
            <span>-</span>
            <input
              type="number"
              value={filterMaxScore}
              onChange={(e) => setFilterMaxScore(Number(e.target.value))}
              className="w-14 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 text-center"
              min={0}
              max={100}
            />
          </div>

          {/* Risk filter */}
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value as RiskLevel | '')}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 min-w-[110px]"
          >
            {RISK_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          {/* Source filter */}
          <select
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 min-w-[110px]"
          >
            {SOURCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          {/* Tag filter */}
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 min-w-[110px]"
          >
            <option value="">全部标签</option>
            {ALL_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          {/* Reset */}
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-gray-400 hover:text-white text-sm transition-colors px-3 py-2"
          >
            <RotateCcw size={14} />
            重置
          </button>

          {/* Count */}
          <span className="text-xs text-gray-500 ml-auto">
            {filteredCandidates.length} / {candidates.length} 人
          </span>
        </div>
      </GlassCard>

      {/* Candidate Table */}
      <div className="page-enter-item">
        <GlassCard className="p-0 overflow-hidden">
          <DataTable columns={columns} data={filteredCandidates as unknown as Record<string, unknown>[]} />
        </GlassCard>
      </div>

      {/* Detail Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={closeDetail}
        title={selectedCandidate?.name ?? '候选人详情'}
        width="560px"
      >
        {selectedCandidate && (
          <div className="space-y-6">
            {/* Basic info */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
                {selectedCandidate.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-white">{selectedCandidate.name}</h3>
                <p className="text-sm text-gray-400">{getJobTitle(selectedCandidate.targetJobId)}</p>
                <div className="flex gap-2 mt-1">
                  <GlowBadge variant={RISK_VARIANT_MAP[selectedCandidate.riskLevel]}>
                    {RISK_LABEL_MAP[selectedCandidate.riskLevel]}
                  </GlowBadge>
                  <GlowBadge variant="blue">
                    {STAGE_LABEL_MAP[selectedCandidate.stage]}
                  </GlowBadge>
                </div>
              </div>
              <ProgressRing value={selectedCandidate.matchScore} size={72} />
            </div>

            {/* Summary */}
            <p className="text-sm text-gray-300 leading-relaxed">{selectedCandidate.summary}</p>

            {/* Tabs */}
            <div className="flex border-b border-white/10">
              {[
                { key: 'profile' as const, label: 'AI 画像', icon: <Tags size={14} /> },
                { key: 'match' as const, label: '匹配建议', icon: <Lightbulb size={14} /> },
                { key: 'comm' as const, label: '沟通记录', icon: <MessageSquare size={14} /> },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? 'text-blue-400 border-blue-400'
                      : 'text-gray-500 border-transparent hover:text-gray-300'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div ref={profileSectionsRef} className="min-h-[200px]">
              {activeTab === 'profile' && (
                <div className="space-y-4">
                  {/* Skills */}
                  <div className="profile-section">
                    <h4 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-1.5">
                      <Tags size={14} />
                      技能标签
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedCandidate.skills.map((skill) => (
                        <GlowBadge key={skill} variant="cyan">
                          {skill}
                        </GlowBadge>
                      ))}
                    </div>
                  </div>

                  {/* Education */}
                  <div className="profile-section">
                    <h4 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-1.5">
                      <GraduationCap size={14} />
                      教育背景
                    </h4>
                    <GlassCard className="p-3">
                      <p className="text-sm text-gray-200">{selectedCandidate.education}</p>
                    </GlassCard>
                  </div>

                  {/* Work Experience */}
                  <div className="profile-section">
                    <h4 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-1.5">
                      <Briefcase size={14} />
                      工作经历
                    </h4>
                    <GlassCard className="p-3">
                      <p className="text-sm text-gray-200 leading-relaxed">
                        {selectedCandidate.workExperience}
                      </p>
                    </GlassCard>
                  </div>

                  {/* Tags */}
                  {selectedCandidate.tags.length > 0 && (
                    <div className="profile-section">
                      <h4 className="text-sm font-medium text-gray-400 mb-2">标签</h4>
                      <div className="flex gap-2 flex-wrap">
                        {selectedCandidate.tags.map((tag) => (
                          <GlowBadge key={tag} variant="purple">
                            {tag}
                          </GlowBadge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'match' && (
                <div className="space-y-4">
                  {/* AI Match Analysis */}
                  <div className="profile-section">
                    <h4 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-1.5">
                      <Sparkles size={14} />
                      AI 匹配分析
                    </h4>
                    <GlassCard className="p-4">
                      <p className="text-sm text-gray-200 leading-relaxed">
                        基于 {getJobTitle(selectedCandidate.targetJobId)} 岗位要求，该候选人整体匹配度为{' '}
                        <span className={`font-bold ${getMatchColor(selectedCandidate.matchScore)}`}>
                          {selectedCandidate.matchScore}%
                        </span>
                        。{selectedCandidate.summary}
                      </p>
                      <div className="mt-3 flex gap-2">
                        {selectedCandidate.skills.slice(0, 4).map((s) => {
                          const job = jobs.find((j) => j.id === selectedCandidate.targetJobId)
                          const isMatch = job?.requirements.some((r) =>
                            r.toLowerCase().includes(s.toLowerCase())
                          )
                          return (
                            <GlowBadge key={s} variant={isMatch ? 'green' : 'orange'}>
                              {s} {isMatch ? '(匹配)' : '(待评估)'}
                            </GlowBadge>
                          )
                        })}
                      </div>
                    </GlassCard>
                  </div>

                  {/* Recommended Questions */}
                  <div className="profile-section">
                    <h4 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-1.5">
                      <Lightbulb size={14} />
                      推荐面试问题
                    </h4>
                    <div className="space-y-2">
                      {getRecommendedQuestions(selectedCandidate).map((q, i) => (
                        <GlassCard key={i} className="p-3">
                          <p className="text-sm text-gray-200">
                            <span className="text-blue-400 mr-2">Q{i + 1}.</span>
                            {q}
                          </p>
                        </GlassCard>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'comm' && (
                <div className="space-y-3">
                  {candidateInterviews.length > 0 ? (
                    candidateInterviews.map((interview) => (
                      <div key={interview.id} className="profile-section">
                        <GlassCard className="p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-white">
                              第{interview.round}轮 - {interview.interviewer}
                            </span>
                            <GlowBadge
                              variant={
                                interview.status === 'completed'
                                  ? 'green'
                                  : interview.status === 'scheduled'
                                    ? 'blue'
                                    : 'orange'
                              }
                            >
                              {interview.status === 'completed'
                                ? '已完成'
                                : interview.status === 'scheduled'
                                  ? '待进行'
                                  : interview.status === 'in_progress'
                                    ? '进行中'
                                    : '已取消'}
                            </GlowBadge>
                          </div>
                          <p className="text-xs text-gray-500 mb-1">{interview.scheduledAt}</p>
                          {interview.feedback && (
                            <p className="text-sm text-gray-300 mt-2 pl-3 border-l-2 border-blue-500/30">
                              {interview.feedback}
                            </p>
                          )}
                        </GlassCard>
                      </div>
                    ))
                  ) : (
                    <div className="profile-section text-center py-8 text-gray-500">
                      <MessageSquare size={32} className="mx-auto mb-2 opacity-40" />
                      <p className="text-sm">暂无沟通记录</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Import Modal */}
      <Modal isOpen={importOpen} onClose={() => setImportOpen(false)} title="导入简历" size="md">
        <div className="space-y-4">
          {!importDone ? (
            <>
              {/* Drop zone visual */}
              <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center">
                <Upload size={32} className="mx-auto mb-2 text-gray-500" />
                <p className="text-sm text-gray-400">拖拽文件到此处或点击上传</p>
                <p className="text-xs text-gray-600 mt-1">支持 PDF、Word 格式</p>
              </div>

              {/* Upload progress */}
              <div className="space-y-3">
                {uploadFiles.map((file, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <FileText size={16} className="text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-300 truncate">{file.name}</span>
                        {file.done && <CheckCircle size={14} className="text-green-400 flex-shrink-0" />}
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="upload-progress-bar h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                          style={{ width: '0%' }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-6">
              <CheckCircle size={48} className="mx-auto mb-3 text-green-400" />
              <p className="text-lg font-medium text-white">成功导入 3 份简历</p>
              <p className="text-sm text-gray-400 mt-1">AI 正在自动解析和初筛中...</p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}

// --- Helper: generate mock interview questions ---

function getRecommendedQuestions(candidate: Candidate): string[] {
  const job = jobs.find((j) => j.id === candidate.targetJobId)
  const dept = job?.department ?? ''

  const baseQuestions: string[] = []

  if (dept === '技术部') {
    baseQuestions.push(
      `您在 ${candidate.skills[0] ?? '相关技术'} 方面最自豪的项目是什么？能详细描述一下架构设计吗？`,
      `面对高并发场景，您通常如何设计和优化系统？能举一个实际案例吗？`,
      `您如何保证代码质量？在团队协作中推行过哪些工程化实践？`
    )
  } else if (dept === '产品部') {
    baseQuestions.push(
      '请描述一个您主导的产品从 0 到 1 的完整过程。',
      '当需求方和你的产品判断有分歧时，您通常如何处理？',
      '您如何衡量一个功能是否成功？会用哪些数据指标？'
    )
  } else if (dept === '设计部') {
    baseQuestions.push(
      '请介绍一下您参与过的设计系统搭建经验。',
      '在设计评审中收到负面反馈时，您通常如何应对？',
      '您如何平衡设计美学和用户体验？能举一个例子吗？'
    )
  } else if (dept === '数据部') {
    baseQuestions.push(
      '请描述一个您通过数据分析影响业务决策的案例。',
      '您常用的数据分析方法和工具有哪些？',
      '面对脏数据，您一般如何处理？有什么标准化流程吗？'
    )
  } else {
    baseQuestions.push(
      '请做一个简单的自我介绍，重点谈谈您的核心竞争力。',
      '您对这个岗位最大的期待是什么？',
      '您未来的职业规划是怎样的？'
    )
  }

  return baseQuestions
}
