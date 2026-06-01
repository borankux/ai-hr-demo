import { useState, useRef, useCallback } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  Sparkles,
  FileText,
  BarChart3,
  AlertTriangle,
  MessageSquare,
  CheckCircle2,
  Loader2,
  User,
  Briefcase,
} from 'lucide-react'
import candidates from '@/data/candidates'
import jobs from '@/data/jobs'
import type { Candidate } from '@/types'
import {
  GlassCard,
  NeonButton,
  ProgressRing,
  RadarChart,
  Stepper,
  AIStreamingText,
  GlowBadge,
} from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

gsap.registerPlugin(useGSAP)

// --- Types ---

interface StepInfo {
  title: string
  description: string
}

interface AnalysisOutput {
  summary: string
  matchScore: number
  radarItems: { label: string; value: number }[]
  risks: { title: string; detail: string }[]
  questions: string[]
  conclusion: string
}

// --- Constants ---

const STEPS: StepInfo[] = [
  { title: '读取 JD', description: '解析岗位需求和任职要求' },
  { title: '解析简历', description: '提取候选人关键信息' },
  { title: '匹配岗位画像', description: '计算各维度匹配度' },
  { title: '识别风险点', description: '分析潜在风险因素' },
  { title: '生成面试建议', description: '输出面试问题和评估建议' },
]

// --- Helpers ---

function getJobTitle(jobId: string): string {
  return jobs.find((j) => j.id === jobId)?.title ?? '未知岗位'
}

function generateAnalysis(candidate: Candidate): AnalysisOutput {
  const job = jobs.find((j) => j.id === candidate.targetJobId)
  const isTech = job?.department === '技术部'
  const isProduct = job?.department === '产品部'
  const isDesign = job?.department === '设计部'

  const skillCount = candidate.skills.length
  const baseScore = candidate.matchScore

  const radarItems = isTech
    ? [
        { label: '技术深度', value: Math.min(baseScore + 5, 100) },
        { label: '技术广度', value: Math.min(skillCount * 12, 95) },
        { label: '工程经验', value: Math.min(baseScore - 5, 90) },
        { label: '系统设计', value: Math.min(baseScore - 2, 92) },
        { label: '团队协作', value: 78 },
        { label: '学习能力', value: 82 },
      ]
    : isProduct
      ? [
          { label: '产品思维', value: Math.min(baseScore + 3, 95) },
          { label: '数据分析', value: 75 },
          { label: '用户洞察', value: 82 },
          { label: '跨部门协作', value: 80 },
          { label: '项目管理', value: 72 },
          { label: '商业意识', value: 68 },
        ]
      : isDesign
        ? [
            { label: '设计能力', value: Math.min(baseScore + 4, 96) },
            { label: '设计系统', value: 85 },
            { label: '用户研究', value: 78 },
            { label: '视觉表现', value: 88 },
            { label: '交互设计', value: 80 },
            { label: '工具熟练度', value: 90 },
          ]
        : [
            { label: '专业技能', value: Math.min(baseScore + 2, 93) },
            { label: '项目经验', value: 80 },
            { label: '沟通能力', value: 76 },
            { label: '学习能力', value: 78 },
            { label: '团队协作', value: 74 },
            { label: '创新能力', value: 70 },
          ]

  const riskCount = candidate.riskLevel === 'high' ? 3 : candidate.riskLevel === 'medium' ? 2 : 1

  const allRisks = [
    { title: '薪资期望超出预算', detail: '根据市场行情分析，该候选人期望薪资可能高于本岗位预算范围' },
    { title: '稳定性需关注', detail: '过往工作经历中有短期任职情况，需在面试中深入了解离职原因' },
    { title: '技术栈差异', detail: '部分核心技术栈与岗位要求存在差异，需评估学习适应能力' },
    { title: '经验深度不足', detail: '在关键领域的深度经验与岗位要求存在一定差距' },
  ]

  const risks = allRisks.slice(0, riskCount)

  const questions = isTech
    ? [
        `请详细介绍一个您使用 ${candidate.skills[0] ?? '相关技术'} 的核心项目，包括架构设计和关键决策。`,
        '面对系统性能瓶颈时，您通常的排查思路是什么？能举一个实际案例吗？',
        '您如何设计一个高可用、可扩展的微服务架构？请描述关键设计要点。',
        '在代码评审中，您最关注的三个方面是什么？为什么？',
        '请描述一次您推动技术改进的经历，遇到了什么阻力，如何解决的？',
      ]
    : isProduct
      ? [
          '请描述一个您从 0 到 1 主导的产品，包括用户调研、需求分析到上线全过程。',
          '当数据指标和用户反馈出现矛盾时，您如何做出产品决策？',
          '请分享一个您通过数据分析驱动产品优化的实际案例。',
          '您如何管理多方需求方的优先级冲突？',
          '描述一次产品上线后效果不达预期的经历，您学到了什么？',
        ]
      : isDesign
        ? [
            '请展示您设计系统中的核心组件，并说明设计决策背后的思考。',
            '当设计方案被利益相关方否决时，您如何处理？',
            '如何平衡设计一致性和创新性？请举一个实际例子。',
            '您如何进行用户研究？能分享一个影响设计方向的研究发现吗？',
            '请描述一次您推动设计系统在团队中落地的经历。',
          ]
        : [
            '请做一个简短的自我介绍，重点说明您的核心优势和职业成就。',
            '您为什么对这个岗位感兴趣？您认为自己最大的竞争力是什么？',
            '请描述一个您遇到的最大的工作挑战，以及您是如何克服的。',
            '您如何看待这个行业的未来发展趋势？',
            '您未来 3-5 年的职业规划是什么？',
          ]

  const conclusion =
    candidate.riskLevel === 'low'
      ? `综合评估，${candidate.name}与${getJobTitle(candidate.targetJobId)}岗位高度匹配（${candidate.matchScore}%），核心技能覆盖全面，建议尽快推进面试流程。重点关注团队文化适配性和薪资期望。`
      : candidate.riskLevel === 'medium'
        ? `${candidate.name}与${getJobTitle(candidate.targetJobId)}岗位匹配度为${candidate.matchScore}%，具备一定基础但存在待确认项。建议安排面试进一步评估核心能力，特别关注风险点的实际影响。`
        : `${candidate.name}与${getJobTitle(candidate.targetJobId)}岗位匹配度偏低（${candidate.matchScore}%），存在多项需要深入评估的风险因素。建议谨慎推进，或在面试中重点验证关键能力缺口。`

  return {
    summary: candidate.summary,
    matchScore: candidate.matchScore,
    radarItems,
    risks,
    questions,
    conclusion,
  }
}

function generateInterviewQuestions(candidate: Candidate): string {
  const job = jobs.find((j) => j.id === candidate.targetJobId)
  const questions = generateAnalysis(candidate).questions
  let text = `📋 ${candidate.name} - ${getJobTitle(candidate.targetJobId)} 面试题\n\n`
  text += `基于岗位要求（${job?.department ?? ''}）和候选人画像生成以下面试题：\n\n`
  questions.forEach((q, i) => {
    text += `${i + 1}. ${q}\n\n`
  })
  text += `💡 建议面试时长：60-90分钟，重点考察第1-3题。`
  return text
}

function generateReport(candidate: Candidate): string {
  const analysis = generateAnalysis(candidate)
  let text = `📊 候选人评估报告\n`
  text += `━━━━━━━━━━━━━━━━━━━━\n\n`
  text += `👤 姓名：${candidate.name}\n`
  text += `💼 目标岗位：${getJobTitle(candidate.targetJobId)}\n`
  text += `📈 综合匹配度：${analysis.matchScore}%\n`
  text += `⚠️  风险等级：${candidate.riskLevel === 'low' ? '低' : candidate.riskLevel === 'medium' ? '中' : '高'}\n\n`
  text += `📝 候选人摘要\n${candidate.summary}\n\n`
  text += `🎯 核心技能\n${candidate.skills.join('、')}\n\n`
  text += `🎓 教育背景\n${candidate.education}\n\n`
  text += `💼 工作经历\n${candidate.workExperience}\n\n`
  if (analysis.risks.length > 0) {
    text += `⚠️  风险提示\n`
    analysis.risks.forEach((r, i) => {
      text += `${i + 1}. ${r.title}：${r.detail}\n`
    })
    text += '\n'
  }
  text += `✅ 综合建议\n${analysis.conclusion}`
  return text
}

// --- Component ---

export default function AssistantPage() {
  const prefersReduced = usePrefersReducedMotion()
  const pageRef = useRef<HTMLDivElement>(null)

  // Input states
  const [selectedJobId, setSelectedJobId] = useState('')
  const [selectedCandidateId, setSelectedCandidateId] = useState('')
  const [analysisGoal, setAnalysisGoal] = useState('')

  // Analysis states
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [currentStep, setCurrentStep] = useState(-1)
  const [stepDescriptions, setStepDescriptions] = useState<string[]>([])
  const [analysisResult, setAnalysisResult] = useState<AnalysisOutput | null>(null)

  // Streaming states
  const [isStreamingQuestions, setIsStreamingQuestions] = useState(false)
  const [interviewQuestionsText, setInterviewQuestionsText] = useState('')
  const [isStreamingReport, setIsStreamingReport] = useState(false)
  const [reportText, setReportText] = useState('')

  // Output section ref
  const outputRef = useRef<HTMLDivElement>(null)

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

  // Output stagger animation when analysis completes
  useGSAP(
    () => {
      if (!outputRef.current || !analysisResult || prefersReduced) return
      const cards = outputRef.current.querySelectorAll('.output-card')
      gsap.fromTo(
        cards,
        { y: 20, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          stagger: 0.12,
          duration: 0.5,
          ease: 'power2.out',
          delay: 0.2,
        }
      )
    },
    { scope: outputRef, dependencies: [analysisResult, prefersReduced] }
  )

  // Risk flash animation
  useGSAP(
    () => {
      if (!outputRef.current || !analysisResult || prefersReduced) return
      const riskCards = outputRef.current.querySelectorAll('.risk-card')
      riskCards.forEach((card) => {
        gsap.fromTo(
          card,
          { boxShadow: '0 0 0 rgba(239,68,68,0)' },
          {
            boxShadow: '0 0 20px rgba(239,68,68,0.3)',
            duration: 0.4,
            yoyo: true,
            repeat: 1,
            ease: 'power2.inOut',
            delay: 0.6,
          }
        )
      })
    },
    { scope: outputRef, dependencies: [analysisResult, prefersReduced] }
  )

  // --- Derived ---

  const filteredCandidates = selectedJobId
    ? candidates.filter((c) => c.targetJobId === selectedJobId)
    : candidates

  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId)

  // --- Actions ---

  const handleAnalyze = useCallback(() => {
    if (!selectedCandidateId) return

    setIsAnalyzing(true)
    setCurrentStep(0)
    setStepDescriptions([])
    setAnalysisResult(null)
    setInterviewQuestionsText('')
    setReportText('')

    const candidate = candidates.find((c) => c.id === selectedCandidateId)!
    const descriptions = [
      `已解析 ${getJobTitle(candidate.targetJobId)} 的岗位要求和任职资格`,
      `已提取 ${candidate.name} 的核心技能、教育背景和工作经历`,
      `各维度匹配度计算完成，综合匹配分 ${candidate.matchScore}%`,
      `已识别 ${candidate.riskLevel === 'high' ? '3' : candidate.riskLevel === 'medium' ? '2' : '1'} 个风险因素`,
      '已生成面试建议和评估报告',
    ]

    const stepDelay = prefersReduced ? 100 : 800

    // Step through each step with delays
    descriptions.forEach((desc, i) => {
      setTimeout(() => {
        setCurrentStep(i + 1)
        setStepDescriptions((prev) => [...prev, desc])

        // On last step, show results
        if (i === descriptions.length - 1) {
          setTimeout(() => {
            setIsAnalyzing(false)
            setAnalysisResult(generateAnalysis(candidate))
          }, stepDelay)
        }
      }, (i + 1) * stepDelay)
    })
  }, [selectedCandidateId, prefersReduced])

  const handleGenerateQuestions = useCallback(() => {
    if (!selectedCandidate) return
    setIsStreamingQuestions(true)
    setInterviewQuestionsText('')
    // Small delay to trigger reset
    setTimeout(() => {
      setInterviewQuestionsText(generateInterviewQuestions(selectedCandidate))
    }, 50)
  }, [selectedCandidate])

  const handleGenerateReport = useCallback(() => {
    if (!selectedCandidate) return
    setIsStreamingReport(true)
    setReportText('')
    setTimeout(() => {
      setReportText(generateReport(selectedCandidate))
    }, 50)
  }, [selectedCandidate])

  const handleStreamingComplete = useCallback((type: 'questions' | 'report') => {
    if (type === 'questions') setIsStreamingQuestions(false)
    if (type === 'report') setIsStreamingReport(false)
  }, [])

  // --- Render ---

  return (
    <div ref={pageRef} className="p-6 min-h-screen">
      <div className="page-enter-item mb-6">
        <h1 className="text-2xl font-bold text-white">AI 招聘助手</h1>
        <p className="mt-1 text-sm text-gray-400">智能分析候选人，生成面试建议和评估报告</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Input */}
        <div className="lg:col-span-3 page-enter-item">
          <GlassCard className="p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <User size={16} className="text-blue-400" />
              分析配置
            </h3>

            {/* Job Select */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">选择岗位</label>
              <select
                value={selectedJobId}
                onChange={(e) => {
                  setSelectedJobId(e.target.value)
                  setSelectedCandidateId('')
                  setAnalysisResult(null)
                  setInterviewQuestionsText('')
                  setReportText('')
                }}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50"
              >
                <option value="">请选择岗位</option>
                {jobs
                  .filter((j) => j.status === 'active')
                  .map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title}
                    </option>
                  ))}
              </select>
            </div>

            {/* Candidate Select */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">选择候选人</label>
              <select
                value={selectedCandidateId}
                onChange={(e) => {
                  setSelectedCandidateId(e.target.value)
                  setAnalysisResult(null)
                  setInterviewQuestionsText('')
                  setReportText('')
                }}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50"
              >
                <option value="">请选择候选人</option>
                {filteredCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.matchScore}%)
                  </option>
                ))}
              </select>
            </div>

            {/* Goal Input */}
            <div>
              <label className="block text-xs text-gray-500 mb-1">分析目标（可选）</label>
              <textarea
                value={analysisGoal}
                onChange={(e) => setAnalysisGoal(e.target.value)}
                placeholder="例如：重点关注技术深度和团队管理能力..."
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 resize-none placeholder:text-gray-600"
              />
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <NeonButton
                variant="primary"
                size="md"
                onClick={handleAnalyze}
                className="w-full"
              >
                {isAnalyzing ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}
                {isAnalyzing ? '分析中...' : '分析简历'}
              </NeonButton>
              <NeonButton
                variant="secondary"
                size="sm"
                onClick={handleGenerateQuestions}
                className="w-full"
                disabled={!selectedCandidateId || isAnalyzing}
              >
                <MessageSquare size={14} />
                生成面试题
              </NeonButton>
              <NeonButton
                variant="ghost"
                size="sm"
                onClick={handleGenerateReport}
                className="w-full"
                disabled={!selectedCandidateId || isAnalyzing}
              >
                <FileText size={14} />
                生成候选人报告
              </NeonButton>
            </div>
          </GlassCard>
        </div>

        {/* Middle Column - Analysis Process */}
        <div className="lg:col-span-4 page-enter-item">
          <GlassCard className="p-5 space-y-5">
            <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <BarChart3 size={16} className="text-purple-400" />
              AI 分析过程
            </h3>

            {/* Stepper */}
            <Stepper steps={STEPS} currentStep={Math.max(currentStep, 0)} />

            {/* Step descriptions */}
            <div className="space-y-2 mt-4 min-h-[180px]">
              {stepDescriptions.length === 0 && !isAnalyzing && (
                <div className="text-center py-8 text-gray-600">
                  <Sparkles size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">点击「分析简历」开始 AI 分析</p>
                </div>
              )}
              {stepDescriptions.map((desc, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.03] border border-white/5"
                >
                  <CheckCircle2
                    size={16}
                    className="text-green-400 flex-shrink-0 mt-0.5"
                  />
                  <div>
                    <p className="text-xs text-blue-400 font-medium">步骤 {i + 1}</p>
                    <p className="text-sm text-gray-300">{desc}</p>
                  </div>
                </div>
              ))}
              {isAnalyzing && currentStep < STEPS.length && (
                <div className="flex items-center gap-2 p-2">
                  <Loader2 size={14} className="text-blue-400 animate-spin" />
                  <span className="text-sm text-gray-400">正在处理...</span>
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right Column - Output */}
        <div className="lg:col-span-5 page-enter-item" ref={outputRef}>
          {!analysisResult && !interviewQuestionsText && !reportText && (
            <GlassCard className="p-8 flex flex-col items-center justify-center min-h-[400px]">
              <Briefcase size={48} className="text-gray-600 mb-3" />
              <p className="text-gray-500 text-sm">分析结果将在此处展示</p>
              <p className="text-gray-600 text-xs mt-1">请先选择候选人并点击分析按钮</p>
            </GlassCard>
          )}

          <div className="space-y-4">
            {/* Candidate Summary */}
            {analysisResult && selectedCandidate && (
              <div className="output-card" style={{ opacity: 0 }}>
                <GlassCard className="p-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-lg font-bold text-white flex-shrink-0">
                      {selectedCandidate.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-base font-semibold text-white">{selectedCandidate.name}</h4>
                      <p className="text-sm text-gray-400">{getJobTitle(selectedCandidate.targetJobId)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-1">匹配分</p>
                      <ProgressRing value={analysisResult.matchScore} size={64} />
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 mt-3 leading-relaxed">{analysisResult.summary}</p>
                </GlassCard>
              </div>
            )}

            {/* Radar Chart */}
            {analysisResult && (
              <div className="output-card" style={{ opacity: 0 }}>
                <GlassCard className="p-5">
                  <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                    <BarChart3 size={14} className="text-cyan-400" />
                    技能匹配雷达图
                  </h4>
                  <div className="flex justify-center">
                    <RadarChart items={analysisResult.radarItems} size={240} />
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Risk Items */}
            {analysisResult && analysisResult.risks.length > 0 && (
              <div className="output-card" style={{ opacity: 0 }}>
                <GlassCard className="p-5">
                  <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-red-400" />
                    风险提示
                  </h4>
                  <div className="space-y-2">
                    {analysisResult.risks.map((risk, i) => (
                      <div
                        key={i}
                        className="risk-card p-3 rounded-lg bg-red-500/5 border border-red-500/20"
                      >
                        <p className="text-sm font-medium text-red-300">{risk.title}</p>
                        <p className="text-xs text-red-400/70 mt-1">{risk.detail}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Recommended Questions */}
            {analysisResult && (
              <div className="output-card" style={{ opacity: 0 }}>
                <GlassCard className="p-5">
                  <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                    <MessageSquare size={14} className="text-blue-400" />
                    推荐面试问题
                  </h4>
                  <div className="space-y-2">
                    {analysisResult.questions.map((q, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg bg-white/[0.03] border border-white/5"
                      >
                        <p className="text-sm text-gray-200">
                          <span className="text-blue-400 font-medium mr-2">Q{i + 1}.</span>
                          {q}
                        </p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Conclusion */}
            {analysisResult && (
              <div className="output-card" style={{ opacity: 0 }}>
                <GlassCard className="p-5" glowBorder>
                  <h4 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-green-400" />
                    综合建议
                  </h4>
                  <p className="text-sm text-gray-200 leading-relaxed">
                    {analysisResult.conclusion}
                  </p>
                </GlassCard>
              </div>
            )}

            {/* Streaming Interview Questions */}
            {interviewQuestionsText && (
              <div className="output-card">
                <GlassCard className="p-5">
                  <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                    <MessageSquare size={14} className="text-blue-400" />
                    面试题生成
                  </h4>
                  <div className="bg-white/[0.03] rounded-lg p-4 max-h-[400px] overflow-y-auto">
                    <AIStreamingText
                      text={interviewQuestionsText}
                      speed={20}
                      isStreaming={isStreamingQuestions}
                      onComplete={() => handleStreamingComplete('questions')}
                    />
                  </div>
                </GlassCard>
              </div>
            )}

            {/* Streaming Report */}
            {reportText && (
              <div className="output-card">
                <GlassCard className="p-5">
                  <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                    <FileText size={14} className="text-purple-400" />
                    候选人评估报告
                  </h4>
                  <div className="bg-white/[0.03] rounded-lg p-4 max-h-[500px] overflow-y-auto">
                    <AIStreamingText
                      text={reportText}
                      speed={15}
                      isStreaming={isStreamingReport}
                      onComplete={() => handleStreamingComplete('report')}
                    />
                  </div>
                </GlassCard>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
