import { useState, useRef, useCallback, useEffect } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  Play,
  Pause,
  FileText,
  ClipboardCheck,
  Mic,
  MicOff,
  Clock,
  User,
  Briefcase,
  Star,
  AlertTriangle,
  CheckCircle2,
  Circle,
} from 'lucide-react'
import { GlassCard, GlowBadge, NeonButton, Modal, AIStreamingText, ProgressRing } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import type { Candidate } from '@/types'

gsap.registerPlugin(useGSAP)

// ---------------------------------------------------------------------------
// Mock data — embedded directly
// ---------------------------------------------------------------------------

const MOCK_CANDIDATE: Candidate = {
  id: 'cand-001',
  name: '张明远',
  targetJobId: 'job-001',
  stage: 'tech_interview',
  matchScore: 92,
  riskLevel: 'low',
  lastCommunicationTime: '2026-05-30 10:00',
  source: '猎头',
  tags: ['高潜', '面试官推荐'],
  avatar: '',
  education: '北京大学 · 计算机科学与技术 · 硕士',
  workExperience: '字节跳动 高级前端工程师 3年 | 美团 前端工程师 2年',
  skills: ['React', 'TypeScript', 'Vue', 'Webpack', 'Node.js', 'GraphQL'],
  summary: '7年前端经验，有大厂架构设计经历，技术深度和广度兼备，沟通能力强。',
}

const INTERVIEWER = '赵工（技术负责人）'
const ROUND = 1
const JOB_TITLE = '高级前端工程师'

interface TranscriptMsg {
  id: number
  role: 'interviewer' | 'candidate'
  content: string
}

const TRANSCRIPT: TranscriptMsg[] = [
  { id: 1, role: 'interviewer', content: '明远你好，欢迎来参加面试。先简单介绍一下你自己吧。' },
  { id: 2, role: 'candidate', content: '好的。我是北大计算机硕士毕业，目前在做前端开发。之前在字节跳动做了三年高级前端工程师，主要负责 React 技术栈的大型 SPA 应用，也参与了微前端架构的改造。更早在美团做了两年前端。' },
  { id: 3, role: 'interviewer', content: '你在字节做微前端架构改造，能具体说说方案选型吗？用的什么框架？' },
  { id: 4, role: 'candidate', content: '我们当时对比了 qiankun、Module Federation 和 single-spa，最终选择了 qiankun 作为基座框架。主要是考虑团队 React 技术栈的兼容性，以及沙箱隔离的需求。子应用之间通过发布订阅模式做通信，状态管理用的 Zustand。' },
  { id: 5, role: 'interviewer', content: '你们微前端的性能优化是怎么做的？首屏加载这块有什么方案？' },
  { id: 6, role: 'candidate', content: '性能优化我们主要做了几件事：一是预加载策略，在用户鼠标 hover 到导航菜单的时候就开始加载子应用的资源；二是开启了 Webpack 的 Module Federation 共享依赖，减少了重复打包的 React 体积；三是用了 React Suspense + lazy 做路由级别代码分割。最终首屏 FCP 从 2.8s 降到了 1.1s。' },
  { id: 7, role: 'interviewer', content: 'Fiber 架构你了解吗？React 18 的并发特性在实际项目中怎么用的？' },
  { id: 8, role: 'candidate', content: '了解。Fiber 是 React 16 引入的新的协调引擎，用链表结构替代了之前的递归遍历，实现了可中断的渲染。React 18 的 useTransition 和 useDeferredValue 我们在搜索场景中用了，把关键词匹配这类非紧急更新标记为低优先级，保证输入框的即时响应。搭配 Suspense 做数据获取也很好用。' },
  { id: 9, role: 'interviewer', content: '你说到 Node.js BFF，你们 BFF 层的架构是怎么设计的？' },
  { id: 10, role: 'candidate', content: '我们用的是 Fastify 框架，上层做 GraphQL 聚合，底层调用各个微服务的 REST API。引入了 DataLoader 解决 N+1 查询问题，也做了接口级别的缓存策略，热点数据用 Redis 缓存，TTL 根据业务场景设置。整个 BFF 层的 P99 响应时间控制在 200ms 以内。' },
  { id: 11, role: 'interviewer', content: '如果一个前端页面卡顿，你会怎么排查？' },
  { id: 12, role: 'candidate', content: '首先看是渲染问题还是脚本问题。用 Chrome DevTools Performance 面板录制，看是否有长任务阻塞主线程。如果是渲染问题，检查是不是有大量的 DOM 重排重绘，比如用 Layout Shift 指标看。如果是脚本问题，看是不是有频繁的 re-render，用 React DevTools Profiler 分析组件渲染次数。另外也要检查是否有内存泄漏，用 Memory 面板看堆快照变化。' },
  { id: 13, role: 'interviewer', content: '你觉得你的优势和不足分别是什么？' },
  { id: 14, role: 'candidate', content: '优势是技术视野比较广，从前端到 Node.js 到工程化都有实际经验，而且有大型项目从 0 到 1 的架构经历。不足的话，可能在团队管理方面经验还比较浅，目前带的是一个 5 人小组，如果需要管理更大的团队可能需要学习。' },
]

interface QuestionStep {
  question: string
  followUps: string[]
  covered: string[]
  uncovered: string[]
}

const QUESTION_STEPS: QuestionStep[] = [
  {
    question: '请介绍你的工作经历和技术背景',
    followUps: ['了解候选人对自身经历的总结能力', '判断技术深度和广度'],
    covered: ['技术栈广度'],
    uncovered: ['系统设计能力', '性能优化', '团队协作', '架构设计'],
  },
  {
    question: '你在字节做微前端架构改造，能具体说说方案选型吗？',
    followUps: ['为什么选择 qiankun 而不是其他方案？', '沙箱隔离怎么实现的？'],
    covered: ['技术栈广度', '架构设计'],
    uncovered: ['性能优化', '团队协作', '系统设计能力'],
  },
  {
    question: '微前端的性能优化是怎么做的？',
    followUps: ['首屏加载优化具体指标是多少？', '有没有遇到什么坑？'],
    covered: ['技术栈广度', '架构设计', '性能优化'],
    uncovered: ['团队协作', '系统设计能力'],
  },
  {
    question: 'React 18 并发特性在实际项目中怎么用的？',
    followUps: ['Fiber 架构的核心原理是什么？', 'useTransition 的使用场景？'],
    covered: ['技术栈广度', '架构设计', '性能优化', '系统设计能力'],
    uncovered: ['团队协作'],
  },
  {
    question: 'BFF 层的架构是怎么设计的？',
    followUps: ['DataLoader 解决 N+1 的原理？', '缓存策略怎么设计的？'],
    covered: ['技术栈广度', '架构设计', '性能优化', '系统设计能力', '团队协作'],
    uncovered: [],
  },
]

// Keywords to highlight
const HIGHLIGHT_KEYWORDS = [
  'React', 'Vue', 'TypeScript', 'Node.js', 'Webpack', '微前端', '性能优化',
  'Fiber', 'qiankun', 'GraphQL', 'BFF', 'Fastify', 'DataLoader', 'Suspense',
  'useTransition', 'useDeferredValue', 'Redis', 'Zustand',
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function highlightText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = []
  let remaining = text
  let keyIdx = 0

  while (remaining.length > 0) {
    let earliest = remaining.length
    let matchedKeyword = ''

    for (const kw of HIGHLIGHT_KEYWORDS) {
      const idx = remaining.indexOf(kw)
      if (idx >= 0 && idx < earliest) {
        earliest = idx
        matchedKeyword = kw
      }
    }

    if (!matchedKeyword) {
      parts.push(<span key={keyIdx++}>{remaining}</span>)
      break
    }

    if (earliest > 0) {
      parts.push(<span key={keyIdx++}>{remaining.slice(0, earliest)}</span>)
    }
    parts.push(
      <mark key={keyIdx++} className="keyword-highlight rounded bg-yellow-400/20 px-0.5 text-yellow-300">
        {matchedKeyword}
      </mark>,
    )
    remaining = remaining.slice(earliest + matchedKeyword.length)
  }

  return parts
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function InterviewCopilotPage() {
  const prefersReduced = usePrefersReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const transcriptRef = useRef<HTMLDivElement>(null)

  // State
  const [simulating, setSimulating] = useState(false)
  const [paused, setPaused] = useState(false)
  const [elapsed, setElapsed] = useState(0) // seconds
  const [messages, setMessages] = useState<TranscriptMsg[]>([])
  const [currentStepIdx, setCurrentStepIdx] = useState(0)
  const [showReportModal, setShowReportModal] = useState(false)
  const [streamingSummary, setStreamingSummary] = useState(false)
  const [summaryText, setSummaryText] = useState('')
  const [summaryStreamDone, setSummaryStreamDone] = useState(false)

  // Evaluation state (gradually revealed)
  const [evalState, setEvalState] = useState({
    techScore: 0,
    techComment: '',
    commScore: 0,
    commComment: '',
    projectScore: 0,
    projectComment: '',
    risk: '',
    conclusion: '',
  })

  // Refs for timer
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const msgIndexRef = useRef(0)
  const completedRef = useRef(false)

  // Derived
  const currentStep = QUESTION_STEPS[Math.min(currentStepIdx, QUESTION_STEPS.length - 1)]
  const coveredCount = currentStep.covered.length
  const totalCount = currentStep.covered.length + currentStep.uncovered.length
  const progressPct = totalCount > 0 ? Math.round((coveredCount / totalCount) * 100) : 0

  // ---- Timer ----
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setElapsed((s) => s + 1)
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  // ---- Update evaluation progressively ----
  const updateEval = useCallback((msgIdx: number) => {
    if (msgIdx >= 2) {
      setEvalState((p) => ({
        ...p,
        techScore: msgIdx >= 6 ? 4 : msgIdx >= 4 ? 3 : msgIdx >= 2 ? 2 : 0,
        techComment: msgIdx >= 6
          ? 'React 底层原理理解深入，能结合实际项目讲解 Fiber 架构和并发特性，技术深度优秀。'
          : msgIdx >= 4
            ? '技术基础扎实，能清晰表达方案选型思路。'
            : msgIdx >= 2
              ? '初步印象良好，表达清晰。'
              : '',
      }))
    }
    if (msgIdx >= 4) {
      setEvalState((p) => ({
        ...p,
        commScore: msgIdx >= 10 ? 4 : 3,
        commComment: msgIdx >= 10
          ? '沟通非常流畅，能精准理解问题并给出结构化回答，逻辑性强。'
          : '表达清晰，回答有条理。',
      }))
    }
    if (msgIdx >= 8) {
      setEvalState((p) => ({
        ...p,
        projectScore: msgIdx >= 12 ? 5 : 4,
        projectComment: msgIdx >= 12
          ? '项目经历真实性高，数据具体（FCP 2.8s→1.1s、P99 200ms），体现真实架构能力。'
          : '项目细节较充分，有具体技术方案描述。',
      }))
    }
    if (msgIdx >= 10) {
      setEvalState((p) => ({
        ...p,
        risk: '无明显风险。候选人自我认知清晰，能客观评价自身不足。',
      }))
    }
    if (msgIdx >= 12) {
      setEvalState((p) => ({
        ...p,
        conclusion:
          '强烈推荐进入下一轮。候选人技术深度和广度兼备，有大型项目架构经验，沟通能力出色，匹配度极高。建议二面重点考察团队管理和系统设计能力。',
      }))
    }
  }, [])

  // ---- Start simulation ----
  const startSimulation = useCallback(() => {
    // Reset state
    setMessages([])
    setElapsed(0)
    setCurrentStepIdx(0)
    setEvalState({ techScore: 0, techComment: '', commScore: 0, commComment: '', projectScore: 0, projectComment: '', risk: '', conclusion: '' })
    setSummaryText('')
    setSummaryStreamDone(false)
    setStreamingSummary(false)
    completedRef.current = false
    msgIndexRef.current = 0

    setSimulating(true)
    setPaused(false)
    startTimer()

    simIntervalRef.current = setInterval(() => {
      const idx = msgIndexRef.current
      if (idx >= TRANSCRIPT.length) {
        if (simIntervalRef.current) clearInterval(simIntervalRef.current)
        setSimulating(false)
        completedRef.current = true
        stopTimer()
        return
      }

      const msg = TRANSCRIPT[idx]
      setMessages((prev) => [...prev, msg])

      // Update step
      if (idx === 2) setCurrentStepIdx(1)
      else if (idx === 4) setCurrentStepIdx(2)
      else if (idx === 7) setCurrentStepIdx(3)
      else if (idx === 9) setCurrentStepIdx(4)

      updateEval(idx)
      msgIndexRef.current = idx + 1
    }, 2500)
  }, [startTimer, stopTimer, updateEval])

  // ---- Pause / Resume ----
  const togglePause = useCallback(() => {
    if (paused) {
      // Resume
      setPaused(false)
      startTimer()
      simIntervalRef.current = setInterval(() => {
        const idx = msgIndexRef.current
        if (idx >= TRANSCRIPT.length) {
          if (simIntervalRef.current) clearInterval(simIntervalRef.current)
          setSimulating(false)
          completedRef.current = true
          stopTimer()
          return
        }
        const msg = TRANSCRIPT[idx]
        setMessages((prev) => [...prev, msg])
        if (idx === 2) setCurrentStepIdx(1)
        else if (idx === 4) setCurrentStepIdx(2)
        else if (idx === 7) setCurrentStepIdx(3)
        else if (idx === 9) setCurrentStepIdx(4)
        updateEval(idx)
        msgIndexRef.current = idx + 1
      }, 2500)
    } else {
      // Pause
      setPaused(true)
      stopTimer()
      if (simIntervalRef.current) clearInterval(simIntervalRef.current)
    }
  }, [paused, startTimer, stopTimer, updateEval])

  // ---- Generate Summary ----
  const handleGenerateSummary = useCallback(() => {
    const text = `面试纪要 — ${MOCK_CANDIDATE.name}

面试轮次：第${ROUND}轮技术面
面试官：${INTERVIEWER}
面试时长：${formatTime(elapsed)}

一、技术能力
候选人对 React 技术栈掌握深入，能清晰讲解 Fiber 架构原理和 React 18 并发特性。微前端架构方案选型思路清晰，性能优化有具体数据支撑（FCP 从 2.8s 降至 1.1s）。

二、架构能力
具备 BFF 层设计经验，熟悉 GraphQL + DataLoader 模式，缓存策略设计合理。有大型 SPA 应用从 0 到 1 的架构经历。

三、沟通与表达
表达流畅，回答结构化，能精准理解问题意图。自我认知清晰，能客观评价自身优势和不足。

四、综合评价
强烈推荐进入下一轮。建议二面重点考察团队管理和系统设计能力。`

    setSummaryText(text)
    setStreamingSummary(true)
    setSummaryStreamDone(false)
  }, [elapsed])

  // ---- Cleanup ----
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (simIntervalRef.current) clearInterval(simIntervalRef.current)
    }
  }, [])

  // ---- GSAP: Animate new messages ----
  useEffect(() => {
    if (prefersReduced || messages.length === 0 || !transcriptRef.current) return
    const lastEl = transcriptRef.current.querySelector(`[data-msg-id="${messages.length}"]`)
    if (lastEl) {
      gsap.fromTo(
        lastEl,
        { autoAlpha: 0, x: messages[messages.length - 1].role === 'interviewer' ? 20 : -20 },
        { autoAlpha: 1, x: 0, duration: 0.35, ease: 'power2.out' },
      )
    }
  }, [messages, prefersReduced])

  // ---- GSAP: keyword highlights flash ----
  useEffect(() => {
    if (prefersReduced || messages.length === 0 || !transcriptRef.current) return
    const marks = transcriptRef.current.querySelectorAll('.keyword-highlight')
    if (marks.length === 0) return
    const lastMark = marks[marks.length - 1]
    gsap.fromTo(
      lastMark,
      { backgroundColor: 'rgba(250, 204, 21, 0.4)' },
      { backgroundColor: 'rgba(250, 204, 21, 0.2)', duration: 0.8, ease: 'power2.out' },
    )
  }, [messages, prefersReduced])

  // ---- GSAP: page entrance ----
  useGSAP(
    () => {
      if (prefersReduced || !containerRef.current) return
      const items = containerRef.current.querySelectorAll('.page-enter-item')
      gsap.from(items, {
        y: 20,
        autoAlpha: 0,
        stagger: 0.06,
        duration: 0.4,
        ease: 'power2.out',
      })
    },
    { scope: containerRef, dependencies: [prefersReduced] },
  )

  // =======================================================================
  return (
    <div ref={containerRef} className="flex h-full flex-col gap-3 p-4 lg:p-6">
      {/* ---- Top Info Bar ---- */}
      <div className="page-enter-item flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <User size={16} className="text-blue-400" />
          <span className="text-sm font-semibold text-white">{MOCK_CANDIDATE.name}</span>
        </div>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-2">
          <Briefcase size={14} className="text-gray-400" />
          <span className="text-sm text-gray-300">{JOB_TITLE}</span>
        </div>
        <div className="h-4 w-px bg-white/10" />
        <span className="text-sm text-gray-400">第 {ROUND} 轮</span>
        <div className="h-4 w-px bg-white/10" />
        <span className="text-sm text-gray-400">面试官：{INTERVIEWER}</span>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-1.5">
          <Clock size={14} className={simulating ? 'text-green-400' : 'text-gray-400'} />
          <span className={`font-mono text-sm ${simulating ? 'text-green-400' : 'text-gray-400'}`}>
            {formatTime(elapsed)}
          </span>
        </div>
        {simulating && (
          <>
            <div className="h-4 w-px bg-white/10" />
            <GlowBadge variant="green" size="sm">
              <span className="flex items-center gap-1">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
                进行中
              </span>
            </GlowBadge>
          </>
        )}
      </div>

      {/* ---- Three-column layout ---- */}
      <div className="page-enter-item grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[1fr_1fr_1fr]">
        {/* ---- LEFT: Transcript ---- */}
        <GlassCard className="flex flex-col overflow-hidden">
          <div className="border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2">
              {simulating || messages.length > 0 ? (
                <Mic size={14} className="text-green-400" />
              ) : (
                <MicOff size={14} className="text-gray-500" />
              )}
              <span className="text-sm font-medium text-white">实时转写</span>
            </div>
          </div>
          <div
            ref={transcriptRef}
            className="flex-1 overflow-y-auto p-4 scrollbar-thin"
          >
            {messages.length === 0 && (
              <div className="flex h-full items-center justify-center text-sm text-gray-600">
                点击下方「开始模拟面试」按钮开始
              </div>
            )}
            <div className="flex flex-col gap-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  data-msg-id={msg.id}
                  className={`flex ${msg.role === 'interviewer' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'interviewer'
                        ? 'rounded-br-sm bg-blue-500/20 text-blue-100'
                        : 'rounded-bl-sm bg-white/5 text-gray-200'
                    }`}
                  >
                    <p className="mb-1 text-[10px] font-medium opacity-60">
                      {msg.role === 'interviewer' ? '面试官' : MOCK_CANDIDATE.name}
                    </p>
                    {highlightText(msg.content)}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Transcribing indicator */}
          {simulating && !paused && (
            <div className="flex items-center gap-2 border-t border-white/5 px-4 py-2">
              <span className="flex gap-0.5">
                <span className="h-1 w-1 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: '0ms' }} />
                <span className="h-1 w-1 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: '150ms' }} />
                <span className="h-1 w-1 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: '300ms' }} />
              </span>
              <span className="text-xs text-blue-400">转写中...</span>
            </div>
          )}
        </GlassCard>

        {/* ---- MIDDLE: Questions ---- */}
        <GlassCard className="flex flex-col overflow-hidden">
          <div className="border-b border-white/10 px-4 py-3">
            <span className="text-sm font-medium text-white">面试问题与能力点</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            {/* Current question */}
            <div className="mb-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
              <p className="mb-1 text-[10px] font-medium text-blue-400">当前问题</p>
              <p className="text-base font-semibold text-white">{currentStep.question}</p>
            </div>

            {/* Suggested follow-ups */}
            <div className="mb-4">
              <p className="mb-2 text-xs font-medium text-gray-400">建议追问</p>
              <div className="flex flex-col gap-1.5">
                {currentStep.followUps.map((fu, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-xs text-gray-300"
                  >
                    {fu}
                  </div>
                ))}
              </div>
            </div>

            {/* Covered skills */}
            <div className="mb-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-green-400">
                <CheckCircle2 size={12} />
                已覆盖能力点
              </p>
              <div className="flex flex-col gap-1.5">
                {currentStep.covered.map((s) => (
                  <div key={s} className="flex items-center gap-2 rounded-lg bg-green-500/5 px-3 py-1.5 text-xs text-green-300">
                    <CheckCircle2 size={12} className="text-green-400" />
                    {s}
                  </div>
                ))}
              </div>
            </div>

            {/* Uncovered skills */}
            {currentStep.uncovered.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-orange-400">
                  <Circle size={12} />
                  未覆盖能力点
                </p>
                <div className="flex flex-col gap-1.5">
                  {currentStep.uncovered.map((s) => (
                    <div key={s} className="flex items-center gap-2 rounded-lg bg-orange-500/5 px-3 py-1.5 text-xs text-orange-300">
                      <Circle size={12} className="text-orange-400" />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress ring */}
            <div className="flex flex-col items-center gap-2 pt-2">
              <ProgressRing value={progressPct} size={100} strokeWidth={8} color="#6366f1" />
              <p className="text-xs text-gray-400">能力点覆盖进度</p>
            </div>
          </div>
        </GlassCard>

        {/* ---- RIGHT: AI Evaluation ---- */}
        <GlassCard className="flex flex-col overflow-hidden">
          <div className="border-b border-white/10 px-4 py-3">
            <span className="text-sm font-medium text-white">AI 实时评估</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            {/* Tech */}
            <EvalSection
              title="技术能力"
              score={evalState.techScore}
              comment={evalState.techComment}
              color="#6366f1"
            />

            {/* Communication */}
            <EvalSection
              title="沟通能力"
              score={evalState.commScore}
              comment={evalState.commComment}
              color="#06b6d4"
            />

            {/* Project authenticity */}
            <EvalSection
              title="项目真实性"
              score={evalState.projectScore}
              comment={evalState.projectComment}
              color="#f59e0b"
            />

            {/* Risk */}
            {evalState.risk && (
              <div className="mb-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-3">
                <div className="mb-1 flex items-center gap-1.5">
                  <AlertTriangle size={12} className="text-yellow-400" />
                  <span className="text-xs font-medium text-yellow-400">风险提示</span>
                </div>
                <p className="text-xs text-yellow-200/80">{evalState.risk}</p>
              </div>
            )}

            {/* Conclusion draft */}
            {evalState.conclusion && (
              <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-3">
                <div className="mb-1 flex items-center gap-1.5">
                  <ClipboardCheck size={12} className="text-green-400" />
                  <span className="text-xs font-medium text-green-400">推荐结论</span>
                </div>
                <p className="text-xs leading-relaxed text-green-200/80">{evalState.conclusion}</p>
              </div>
            )}

            {/* Summary streaming */}
            {streamingSummary && (
              <div className="mt-4 rounded-xl border border-purple-500/20 bg-purple-500/5 p-3">
                <div className="mb-2 flex items-center gap-1.5">
                  <FileText size={12} className="text-purple-400" />
                  <span className="text-xs font-medium text-purple-400">面试纪要</span>
                </div>
                <AIStreamingText
                  text={summaryText}
                  isStreaming={!summaryStreamDone}
                  speed={20}
                  onComplete={() => setSummaryStreamDone(true)}
                />
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* ---- Bottom Controls ---- */}
      <div className="page-enter-item flex items-center justify-center gap-3">
        {!simulating && messages.length === 0 && (
          <NeonButton size="lg" onClick={startSimulation}>
            <Play size={18} />
            开始模拟面试
          </NeonButton>
        )}
        {(simulating || messages.length > 0) && (
          <>
            <NeonButton
              variant={simulating && !paused ? 'secondary' : 'primary'}
              onClick={simulating ? togglePause : startSimulation}
            >
              {simulating && !paused ? (
                <>
                  <Pause size={16} />
                  暂停
                </>
              ) : (
                <>
                  <Play size={16} />
                  {paused ? '继续' : '重新开始'}
                </>
              )}
            </NeonButton>
            {completedRef.current && (
              <>
                <NeonButton variant="secondary" onClick={handleGenerateSummary}>
                  <FileText size={16} />
                  生成纪要
                </NeonButton>
                <NeonButton variant="secondary" onClick={() => setShowReportModal(true)}>
                  <ClipboardCheck size={16} />
                  生成评估报告
                </NeonButton>
              </>
            )}
          </>
        )}
      </div>

      {/* ---- Report Modal ---- */}
      <Modal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        title="面试评估报告"
        size="lg"
      >
        <div className="space-y-4 text-sm text-gray-300">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-1 text-xs text-gray-500">候选人</p>
              <p className="font-semibold text-white">{MOCK_CANDIDATE.name}</p>
            </div>
            <div>
              <p className="mb-1 text-xs text-gray-500">应聘岗位</p>
              <p className="font-semibold text-white">{JOB_TITLE}</p>
            </div>
            <div>
              <p className="mb-1 text-xs text-gray-500">面试轮次</p>
              <p className="font-semibold text-white">第 {ROUND} 轮</p>
            </div>
            <div>
              <p className="mb-1 text-xs text-gray-500">面试时长</p>
              <p className="font-semibold text-white">{formatTime(elapsed)}</p>
            </div>
          </div>

          <div className="h-px bg-white/10" />

          <div>
            <p className="mb-2 text-xs font-medium text-gray-400">能力评分</p>
            <div className="grid grid-cols-3 gap-3">
              <ScoreCard title="技术能力" score={evalState.techScore} comment={evalState.techComment} />
              <ScoreCard title="沟通能力" score={evalState.commScore} comment={evalState.commComment} />
              <ScoreCard title="项目真实性" score={evalState.projectScore} comment={evalState.projectComment} />
            </div>
          </div>

          <div className="h-px bg-white/10" />

          {evalState.risk && (
            <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
              <p className="mb-1 text-xs font-medium text-yellow-400">风险提示</p>
              <p className="text-xs text-yellow-200">{evalState.risk}</p>
            </div>
          )}

          {evalState.conclusion && (
            <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
              <p className="mb-1 text-xs font-medium text-green-400">综合推荐结论</p>
              <p className="text-xs leading-relaxed text-green-200">{evalState.conclusion}</p>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <NeonButton variant="secondary" size="sm" onClick={() => setShowReportModal(false)}>
              关闭
            </NeonButton>
          </div>
        </div>
      </Modal>
    </div>
  )
}

// ===========================================================================
// Sub-components
// ===========================================================================

function EvalSection({
  title,
  score,
  comment,
  color,
}: {
  title: string
  score: number
  comment: string
  color: string
}) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-gray-300">{title}</span>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={12}
              className={i < score ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}
            />
          ))}
        </div>
      </div>
      {comment && (
        <p className="rounded-lg bg-white/[0.02] px-3 py-2 text-xs leading-relaxed text-gray-400">
          {comment}
        </p>
      )}
    </div>
  )
}

function ScoreCard({ title, score, comment }: { title: string; score: number; comment: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <p className="mb-1 text-xs text-gray-500">{title}</p>
      <div className="mb-2 flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={14}
            className={i < score ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}
          />
        ))}
      </div>
      <p className="text-xs leading-relaxed text-gray-400">{comment}</p>
    </div>
  )
}

// ===========================================================================
// Utility
// ===========================================================================

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
