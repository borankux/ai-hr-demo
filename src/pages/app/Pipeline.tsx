import { useState, useRef, useCallback, useEffect } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Filter, ChevronRight, ChevronLeft, Brain, Clock, Calendar, Send, Sparkles, PanelRightClose, PanelRightOpen } from 'lucide-react'
import candidates from '@/data/candidates'
import jobs from '@/data/jobs'
import { GlassCard, GlowBadge, NeonButton } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import type { Candidate, CandidateStage } from '@/types'

gsap.registerPlugin(useGSAP)

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STAGE_ORDER: CandidateStage[] = [
  'new_resume',
  'ai_screening',
  'hr_screening',
  'tech_interview',
  'second_interview',
  'offer',
  'onboarded',
  'rejected',
  'talent_pool',
]

const COLUMN_DEFS: { id: CandidateStage; title: string; color: string }[] = [
  { id: 'new_resume', title: '新简历', color: '#6366f1' },
  { id: 'ai_screening', title: 'AI 初筛', color: '#8b5cf6' },
  { id: 'hr_screening', title: 'HR 初筛', color: '#06b6d4' },
  { id: 'tech_interview', title: '技术一面', color: '#3b82f6' },
  { id: 'second_interview', title: '二面/负责人面', color: '#f59e0b' },
  { id: 'offer', title: 'Offer', color: '#10b981' },
  { id: 'onboarded', title: '入职', color: '#22c55e' },
  { id: 'rejected', title: '淘汰/人才池', color: '#ef4444' },
]

// Map rejected + talent_pool into one visual column
function getVisualStage(stage: CandidateStage): CandidateStage {
  if (stage === 'talent_pool') return 'rejected'
  return stage
}

function getNextStage(stage: CandidateStage): CandidateStage | null {
  const visual = getVisualStage(stage)
  const idx = COLUMN_DEFS.findIndex((c) => c.id === visual)
  if (idx < 0 || idx >= COLUMN_DEFS.length - 1) return null
  return COLUMN_DEFS[idx + 1].id
}

function getScoreColor(score: number): string {
  if (score >= 85) return 'text-green-400'
  if (score >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

function getScoreBadgeVariant(score: number): 'green' | 'orange' | 'red' {
  if (score >= 85) return 'green'
  if (score >= 70) return 'orange'
  return 'red'
}

function getRiskVariant(level: string): 'green' | 'orange' | 'red' {
  if (level === 'low') return 'green'
  if (level === 'medium') return 'orange'
  return 'red'
}

function getRiskLabel(level: string): string {
  if (level === 'low') return '低风险'
  if (level === 'medium') return '中风险'
  return '高风险'
}

const JOB_MAP = Object.fromEntries(jobs.map((j) => [j.id, j.title]))

// ---------------------------------------------------------------------------
// AI Suggestions (computed from data)
// ---------------------------------------------------------------------------

function buildSuggestions(cands: Candidate[]) {
  const now = Date.now()
  const dayMs = 86400000

  const shouldAdvance = cands
    .filter((c) => c.stage !== 'onboarded' && c.stage !== 'rejected' && c.stage !== 'talent_pool' && c.matchScore >= 82)
    .slice(0, 3)

  const noFollowUp = cands
    .filter((c) => {
      if (c.stage === 'onboarded' || c.stage === 'rejected' || c.stage === 'talent_pool') return false
      const last = new Date(c.lastCommunicationTime).getTime()
      return now - last > dayMs * 3
    })
    .slice(0, 3)

  const needInterview = cands.filter(
    (c) => c.stage === 'hr_screening' || c.stage === 'ai_screening',
  )

  const needReject = cands.filter(
    (c) => c.riskLevel === 'high' && c.matchScore < 68 && c.stage !== 'rejected' && c.stage !== 'talent_pool',
  )

  return { shouldAdvance, noFollowUp, needInterview, needReject }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function PipelinePage() {
  const prefersReduced = usePrefersReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const kanbanRef = useRef<HTMLDivElement>(null)

  // State
  const [selectedJob, setSelectedJob] = useState<string>('all')
  const [candidatesState, setCandidatesState] = useState<Candidate[]>(() => [...candidates])
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [flashCardId, setFlashCardId] = useState<string | null>(null)

  // Filter candidates by job
  const filtered = selectedJob === 'all'
    ? candidatesState
    : candidatesState.filter((c) => c.targetJobId === selectedJob)

  // Group into columns
  const columns = COLUMN_DEFS.map((def) => ({
    ...def,
    candidates: filtered.filter((c) => getVisualStage(c.stage) === def.id),
  }))

  // Suggestions
  const suggestions = buildSuggestions(filtered)

  // Track recently-moved card refs for animation
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  // ---- GSAP: stagger column entrance ----
  useGSAP(
    () => {
      if (prefersReduced || !kanbanRef.current) return
      const cols = kanbanRef.current.querySelectorAll('.kanban-col')
      gsap.from(cols, {
        autoAlpha: 0,
        x: 30,
        stagger: 0.08,
        duration: 0.5,
        ease: 'power2.out',
      })
    },
    { scope: kanbanRef, dependencies: [prefersReduced] },
  )

  // ---- GSAP: AI suggestions stagger ----
  const suggestRef = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      if (prefersReduced || !suggestRef.current) return
      const items = suggestRef.current.querySelectorAll('.suggest-item')
      gsap.from(items, {
        autoAlpha: 0,
        x: 20,
        stagger: 0.1,
        duration: 0.4,
        ease: 'power2.out',
      })
    },
    { scope: suggestRef, dependencies: [prefersReduced, panelOpen] },
  )

  // ---- Card flash animation when moved ----
  useEffect(() => {
    if (!flashCardId) return
    const el = cardRefs.current.get(flashCardId)
    if (!el) return
    const tl = gsap.timeline()
    tl.to(el, {
      borderColor: '#22c55e',
      boxShadow: '0 0 16px rgba(34,197,94,0.4)',
      duration: 0.3,
      ease: 'power2.out',
    }).to(el, {
      borderColor: 'rgba(255,255,255,0.1)',
      boxShadow: '0 0 0 rgba(0,0,0,0)',
      duration: 0.6,
      ease: 'power2.inOut',
    })
    const id = flashCardId
    const timer = setTimeout(() => setFlashCardId(null), 1200)
    return () => clearTimeout(timer)
  }, [flashCardId])

  // ---- Advance candidate ----
  const handleAdvance = useCallback(
    (candId: string) => {
      setCandidatesState((prev) =>
        prev.map((c) => {
          if (c.id !== candId) return c
          const next = getNextStage(c.stage)
          if (!next) return c
          return { ...c, stage: next }
        }),
      )
      setFlashCardId(candId)
    },
    [],
  )

  // ---- Highlight card from suggestion ----
  const handleHighlight = useCallback((id: string) => {
    setHighlightedId(id)
    const el = cardRefs.current.get(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
      if (!prefersReduced) {
        gsap.fromTo(
          el,
          { boxShadow: '0 0 0 rgba(99,102,241,0)' },
          {
            boxShadow: '0 0 20px rgba(99,102,241,0.5)',
            duration: 0.4,
            yoyo: true,
            repeat: 1,
            ease: 'power2.inOut',
          },
        )
      }
    }
    setTimeout(() => setHighlightedId(null), 3000)
  }, [prefersReduced])

  // ---- Scroll kanban left/right ----
  const scrollKanban = (dir: 'left' | 'right') => {
    if (!kanbanRef.current) return
    kanbanRef.current.scrollBy({ left: dir === 'right' ? 320 : -320, behavior: 'smooth' })
  }

  // =======================================================================
  return (
    <div ref={containerRef} className="flex h-full flex-col gap-4 p-4 lg:p-6">
      {/* ---- Header ---- */}
      <div className="page-enter-item flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">招聘流程看板</h1>
          <p className="mt-1 text-sm text-gray-400">实时追踪候选人招聘流程</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="appearance-none rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-8 text-sm text-white outline-none backdrop-blur-sm transition focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30"
            >
              <option value="all">全部岗位</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => setPanelOpen((p) => !p)}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
            title={panelOpen ? '收起 AI 建议' : '展开 AI 建议'}
          >
            {panelOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          </button>
        </div>
      </div>

      {/* ---- Main area: kanban + AI panel ---- */}
      <div className="page-enter-item flex min-h-0 flex-1 gap-4">
        {/* ---- Kanban ---- */}
        <div className="relative min-w-0 flex-1">
          {/* Scroll buttons */}
          <button
            onClick={() => scrollKanban('left')}
            className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/10 bg-[#12121a]/80 p-1.5 text-gray-400 backdrop-blur-sm transition hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scrollKanban('right')}
            className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/10 bg-[#12121a]/80 p-1.5 text-gray-400 backdrop-blur-sm transition hover:bg-white/10 hover:text-white"
          >
            <ChevronRight size={16} />
          </button>

          <div
            ref={kanbanRef}
            className="flex h-full gap-4 overflow-x-auto pb-4 pl-8 pr-8 scrollbar-thin"
          >
            {columns.map((col) => (
              <div key={col.id} className="kanban-col flex w-[290px] min-w-[290px] flex-shrink-0 flex-col">
                {/* Column header */}
                <div className="mb-3 flex items-center gap-2">
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: col.color, boxShadow: `0 0 8px ${col.color}60` }}
                  />
                  <span className="text-sm font-semibold text-white">{col.title}</span>
                  <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-xs text-gray-400">
                    {col.candidates.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="flex flex-1 flex-col gap-2 overflow-y-auto rounded-xl border border-white/5 bg-white/[0.02] p-2 scrollbar-thin">
                  {col.candidates.length === 0 && (
                    <div className="flex flex-1 items-center justify-center py-8 text-xs text-gray-600">
                      暂无候选人
                    </div>
                  )}
                  {col.candidates.map((cand) => (
                    <CandidateKanbanCard
                      key={cand.id}
                      candidate={cand}
                      highlighted={highlightedId === cand.id}
                      canAdvance={!!getNextStage(cand.stage)}
                      onAdvance={() => handleAdvance(cand.id)}
                      cardRef={(el) => {
                        if (el) cardRefs.current.set(cand.id, el)
                        else cardRefs.current.delete(cand.id)
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---- AI Suggestions Panel ---- */}
        {panelOpen && (
          <div
            ref={suggestRef}
            className="suggest-panel flex w-[300px] min-w-[300px] flex-col gap-4 overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl scrollbar-thin"
          >
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-purple-400" />
              <span className="text-sm font-semibold text-white">AI 建议</span>
            </div>

            {/* Should advance */}
            <SuggestionSection
              icon={<ChevronRight size={14} className="text-green-400" />}
              title="建议今日推进"
              items={suggestions.shouldAdvance}
              emptyText="暂无建议"
              onHighlight={handleHighlight}
            />

            {/* No follow-up */}
            <SuggestionSection
              icon={<Clock size={14} className="text-orange-400" />}
              title="超过3天未跟进"
              items={suggestions.noFollowUp}
              emptyText="全部跟进中"
              onHighlight={handleHighlight}
            />

            {/* Need interview */}
            <SuggestionSection
              icon={<Calendar size={14} className="text-blue-400" />}
              title="需要安排面试"
              items={suggestions.needInterview}
              emptyText="暂无待安排"
              onHighlight={handleHighlight}
            />

            {/* Need reject */}
            <SuggestionSection
              icon={<Send size={14} className="text-red-400" />}
              title="建议发送拒信"
              items={suggestions.needReject}
              emptyText="暂无"
              onHighlight={handleHighlight}
            />
          </div>
        )}
      </div>
    </div>
  )
}

// ===========================================================================
// Sub-components
// ===========================================================================

interface CandidateKanbanCardProps {
  candidate: Candidate
  highlighted: boolean
  canAdvance: boolean
  onAdvance: () => void
  cardRef: (el: HTMLDivElement | null) => void
}

function CandidateKanbanCard({
  candidate,
  highlighted,
  canAdvance,
  onAdvance,
  cardRef,
}: CandidateKanbanCardProps) {
  const localRef = useRef<HTMLDivElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  // Combine refs
  const setRefs = useCallback(
    (el: HTMLDivElement | null) => {
      (localRef as React.MutableRefObject<HTMLDivElement | null>).current = el
      cardRef(el)
    },
    [cardRef],
  )

  // GSAP hover lift
  useGSAP(
    () => {
      if (!localRef.current || prefersReduced) return
      const el = localRef.current

      const onEnter = () => {
        gsap.to(el, { y: -4, scale: 1.02, duration: 0.25, ease: 'power2.out' })
      }
      const onLeave = () => {
        gsap.to(el, { y: 0, scale: 1, duration: 0.3, ease: 'power2.out' })
      }

      el.addEventListener('mouseenter', onEnter)
      el.addEventListener('mouseleave', onLeave)
      return () => {
        el.removeEventListener('mouseenter', onEnter)
        el.removeEventListener('mouseleave', onLeave)
      }
    },
    { scope: localRef, dependencies: [prefersReduced] },
  )

  return (
    <div ref={setRefs}>
      <GlassCard
        className={`cursor-pointer p-3 transition-colors ${
          highlighted ? 'border-blue-500/50 bg-blue-500/10' : ''
        }`}
      >
        {/* Top row: name + score */}
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{candidate.name}</p>
            <p className="mt-0.5 truncate text-xs text-gray-400">
              {JOB_MAP[candidate.targetJobId] ?? candidate.targetJobId}
            </p>
          </div>
          <GlowBadge variant={getScoreBadgeVariant(candidate.matchScore)} size="sm">
            {candidate.matchScore}分
          </GlowBadge>
        </div>

        {/* Tags row */}
        <div className="mt-2 flex flex-wrap gap-1">
          <GlowBadge variant={getRiskVariant(candidate.riskLevel)} size="sm">
            {getRiskLabel(candidate.riskLevel)}
          </GlowBadge>
          {candidate.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              className="rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] text-gray-400"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[10px] text-gray-500">
            {candidate.lastCommunicationTime.slice(5, 16)}
          </span>
          {canAdvance && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAdvance()
              }}
              className="flex items-center gap-0.5 rounded-lg bg-blue-500/10 px-2 py-1 text-[10px] font-medium text-blue-400 transition hover:bg-blue-500/20"
            >
              推进
              <ChevronRight size={10} />
            </button>
          )}
        </div>
      </GlassCard>
    </div>
  )
}

// ---------------------------------------------------------------------------
// SuggestionSection
// ---------------------------------------------------------------------------

interface SuggestionSectionProps {
  icon: React.ReactNode
  title: string
  items: Candidate[]
  emptyText: string
  onHighlight: (id: string) => void
}

function SuggestionSection({ icon, title, items, emptyText, onHighlight }: SuggestionSectionProps) {
  return (
    <div className="suggest-item rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <div className="mb-2 flex items-center gap-1.5">
        {icon}
        <span className="text-xs font-medium text-gray-300">{title}</span>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-gray-600">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {items.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => onHighlight(c.id)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-white/5"
              >
                <span className="text-xs font-medium text-white">{c.name}</span>
                <span className="text-[10px] text-gray-500">
                  {JOB_MAP[c.targetJobId]}
                </span>
                <span className={`ml-auto text-[10px] font-semibold ${getScoreColor(c.matchScore)}`}>
                  {c.matchScore}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
