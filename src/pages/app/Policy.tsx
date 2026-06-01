import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import AIStreamingText from '@/components/ui/AIStreamingText'
import NeonButton from '@/components/ui/NeonButton'
import {
  Calendar, Receipt, Clock, CheckCircle2, ArrowRight, LogOut,
  Send, Sparkles, MessageSquare, BookOpen, FileText
} from 'lucide-react'
import approvals from '@/data/approvals'
import employees from '@/data/employees'
import policyKnowledge from '@/data/policyKnowledge'

gsap.registerPlugin(useGSAP)

const approvalTypeConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  leave: { label: '请假', icon: <Calendar size={20} />, color: 'blue' },
  expense: { label: '报销', icon: <Receipt size={20} />, color: 'purple' },
  overtime: { label: '加班', icon: <Clock size={20} />, color: 'cyan' },
  confirmation: { label: '转正', icon: <CheckCircle2 size={20} />, color: 'green' },
  transfer: { label: '调岗', icon: <ArrowRight size={20} />, color: 'orange' },
  resignation: { label: '离职', icon: <LogOut size={20} />, color: 'red' },
}

const statusConfig: Record<string, { label: string; variant: 'orange' | 'green' | 'red' }> = {
  pending: { label: '待审批', variant: 'orange' },
  approved: { label: '已通过', variant: 'green' },
  rejected: { label: '已拒绝', variant: 'red' },
}

const pendingCounts: Record<string, number> = {
  leave: 2,
  expense: 1,
  overtime: 1,
  confirmation: 2,
  transfer: 1,
  resignation: 0,
}

interface ChatMessage {
  role: 'user' | 'ai'
  content: string
  source?: string
}

export default function PolicyPage() {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'ai', content: '你好！我是公司制度问答助手，可以帮你解答关于年假、报销、加班、试用期等方面的制度问题。请问有什么可以帮助你的？' }
  ])
  const [inputText, setInputText] = useState('')
  const [aiStreaming, setAiStreaming] = useState(false)
  const [selectedTab, setSelectedTab] = useState<'approvals' | 'chat'>('approvals')
  const pageRef = useRef<HTMLDivElement>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Approval cards stagger
  useGSAP(() => {
    if (!pageRef.current) return
    const cards = pageRef.current.querySelectorAll('.approval-type-card')
    gsap.fromTo(cards, { autoAlpha: 0, y: 15, scale: 0.95 }, { autoAlpha: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.4, ease: 'back.out(1.2)' })
  }, { scope: pageRef })

  const empName = (id: string) => employees.find(e => e.id === id)?.name || id

  const handleSendQuestion = () => {
    if (!inputText.trim()) return
    const question = inputText
    setInputText('')
    setChatMessages(prev => [...prev, { role: 'user', content: question }])
    setAiStreaming(true)

    setTimeout(() => {
      // Find matching policy
      const match = policyKnowledge.find(p =>
        question.includes(p.question.slice(0, 4)) ||
        p.question.split('').some(char => question.includes(char))
      ) || policyKnowledge[Math.floor(Math.random() * policyKnowledge.length)]

      setChatMessages(prev => [...prev, {
        role: 'ai',
        content: match.answer,
        source: match.source,
      }])
      setAiStreaming(false)
    }, 1500)
  }

  const handleQuickQuestion = (q: string) => {
    setInputText(q)
    setTimeout(() => {
      const question = q
      setInputText('')
      setChatMessages(prev => [...prev, { role: 'user', content: question }])
      setAiStreaming(true)
      setTimeout(() => {
        const match = policyKnowledge.find(p => p.question.includes(q.slice(0, 2))) || policyKnowledge[0]
        setChatMessages(prev => [...prev, { role: 'ai', content: match.answer, source: match.source }])
        setAiStreaming(false)
      }, 1500)
    }, 100)
  }

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader title="审批与制度问答" subtitle="管理审批流程，AI解答公司制度问题" />
      </div>

      {/* Approval Type Cards */}
      <div className="page-enter-item mb-6">
        <div className="grid grid-cols-6 gap-3">
          {(Object.entries(approvalTypeConfig) as [string, typeof approvalTypeConfig[string]][]).map(([type, config]) => (
            <GlassCard key={type} className="approval-type-card p-4 text-center cursor-pointer hover:bg-white/[0.06] transition-colors">
              <div className={`w-11 h-11 mx-auto rounded-xl flex items-center justify-center mb-2 ${
                type === 'leave' ? 'bg-blue-500/20 text-blue-400' :
                type === 'expense' ? 'bg-purple-500/20 text-purple-400' :
                type === 'overtime' ? 'bg-cyan-500/20 text-cyan-400' :
                type === 'confirmation' ? 'bg-green-500/20 text-green-400' :
                type === 'transfer' ? 'bg-orange-500/20 text-orange-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {config.icon}
              </div>
              <p className="text-sm text-white font-medium">{config.label}</p>
              {pendingCounts[type] > 0 && (
                <div className="mt-2">
                  <GlowBadge variant={pendingCounts[type] > 1 ? 'red' : 'orange'} size="sm">
                    {pendingCounts[type]} 待处理
                  </GlowBadge>
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Tab Switch */}
      <div className="page-enter-item flex gap-2 mb-4">
        <button
          onClick={() => setSelectedTab('approvals')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            selectedTab === 'approvals' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-white/[0.03] text-gray-400 border border-white/5'
          }`}
        >
          <FileText size={14} className="inline mr-1.5" />审批列表
        </button>
        <button
          onClick={() => setSelectedTab('chat')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            selectedTab === 'chat' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-white/[0.03] text-gray-400 border border-white/5'
          }`}
        >
          <MessageSquare size={14} className="inline mr-1.5" />制度问答
        </button>
      </div>

      {selectedTab === 'approvals' && (
        <div className="page-enter-item">
          <GlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    {['申请人', '审批类型', '当前审批人', '状态', '提交时间', '操作'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {approvals.map(appr => {
                    const statusInfo = statusConfig[appr.status]
                    const typeInfo = approvalTypeConfig[appr.type]
                    return (
                      <tr key={appr.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-200">{empName(appr.applicantId)}</td>
                        <td className="px-4 py-3 text-gray-300">{typeInfo.label}</td>
                        <td className="px-4 py-3 text-gray-400">{appr.currentApprover}</td>
                        <td className="px-4 py-3"><GlowBadge variant={statusInfo.variant} size="sm">{statusInfo.label}</GlowBadge></td>
                        <td className="px-4 py-3 text-gray-400">{appr.submittedAt}</td>
                        <td className="px-4 py-3">
                          {appr.status === 'pending' && (
                            <div className="flex gap-2">
                              <button className="text-xs text-green-400 hover:text-green-300">通过</button>
                              <button className="text-xs text-red-400 hover:text-red-300">拒绝</button>
                            </div>
                          )}
                          {appr.status !== 'pending' && <span className="text-xs text-gray-500">—</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}

      {selectedTab === 'chat' && (
        <div className="page-enter-item flex-1 flex gap-4 min-h-[500px]">
          {/* Chat */}
          <GlassCard className="flex-1 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2">
              <Sparkles size={16} className="text-purple-400" />
              <span className="text-sm font-medium text-white">制度问答助手</span>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'ai' && (
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-purple-500/20 flex items-center justify-center mr-2 mt-1">
                      <Sparkles size={12} className="text-purple-400" />
                    </div>
                  )}
                  <div className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 ${
                    msg.role === 'user'
                      ? 'bg-blue-500/20 text-blue-100 rounded-br-md'
                      : 'bg-white/[0.06] text-gray-200 rounded-bl-md'
                  }`}>
                    {msg.role === 'ai' && i === chatMessages.length - 1 ? (
                      <AIStreamingText text={msg.content} speed={15} isStreaming={aiStreaming} />
                    ) : (
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    )}
                    {msg.source && (
                      <p className="mt-2 text-[10px] text-blue-400/70 flex items-center gap-1">
                        <BookOpen size={10} /> {msg.source}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="px-4 py-3 border-t border-white/10">
              <div className="flex items-center gap-2">
                <input
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendQuestion()}
                  placeholder="输入你的问题..."
                  className="flex-1 bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
                />
                <NeonButton size="sm" onClick={handleSendQuestion}>
                  <Send size={14} />
                </NeonButton>
              </div>
            </div>
          </GlassCard>

          {/* Quick Questions */}
          <div className="w-64 space-y-3">
            <h4 className="text-xs text-gray-400">常见问题</h4>
            {policyKnowledge.slice(0, 4).map((qa, i) => (
              <GlassCard key={i} className="p-3 cursor-pointer hover:bg-white/[0.06] transition-colors" onClick={() => handleQuickQuestion(qa.question)}>
                <p className="text-xs text-gray-300">{qa.question}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
