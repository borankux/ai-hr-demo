import { useState, useRef, useCallback } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import NeonButton from '@/components/ui/NeonButton'
import AIStreamingText from '@/components/ui/AIStreamingText'
import { MessageSquare, Send, Sparkles, Clock, User } from 'lucide-react'

gsap.registerPlugin(useGSAP)

// --- Mock Data ---

interface Conversation {
  id: string
  candidateId: string
  name: string
  stage: string
  lastMessage: string
  unread: number
  time: string
  avatar: string
  needReply: boolean
}

interface ChatMessage {
  role: 'hr' | 'candidate'
  content: string
  time: string
}

const conversations: Conversation[] = [
  { id: 'conv-1', candidateId: 'cand-001', name: '张明远', stage: '技术面试', lastMessage: '好的，我明天下午2点方便参加二面', unread: 1, time: '14:30', avatar: '', needReply: false },
  { id: 'conv-2', candidateId: 'cand-002', name: '刘思琪', stage: 'HR初筛', lastMessage: '请问面试结果什么时候出？', unread: 2, time: '10:15', avatar: '', needReply: true },
  { id: 'conv-3', candidateId: 'cand-003', name: '陈浩然', stage: 'Offer阶段', lastMessage: '收到Offer，我考虑一下', unread: 0, time: '09:00', avatar: '', needReply: false },
  { id: 'conv-4', candidateId: 'cand-004', name: '王芳', stage: '技术面试', lastMessage: '我准备好了，随时可以面试', unread: 0, time: '16:45', avatar: '', needReply: true },
  { id: 'conv-5', candidateId: 'cand-006', name: '孙佳宁', stage: '二面安排', lastMessage: '请问二面具体是哪位面试官？', unread: 1, time: '15:00', avatar: '', needReply: true },
  { id: 'conv-6', candidateId: 'cand-007', name: '周鹏飞', stage: 'AI初筛', lastMessage: '我对贵司的AI岗位非常感兴趣', unread: 3, time: '09:30', avatar: '', needReply: true },
  { id: 'conv-7', candidateId: 'cand-010', name: '吴晓燕', stage: '技术面试', lastMessage: '作品集已发送到您邮箱', unread: 0, time: '11:00', avatar: '', needReply: false },
  { id: 'conv-8', candidateId: 'cand-017', name: '冯宇航', stage: 'Offer阶段', lastMessage: '薪资方面是否还有商量的空间？', unread: 1, time: '11:30', avatar: '', needReply: true },
  { id: 'conv-9', candidateId: 'cand-014', name: '徐婉清', stage: 'HR初筛', lastMessage: '方便安排下周的电话面试吗？', unread: 2, time: '09:45', avatar: '', needReply: true },
  { id: 'conv-10', candidateId: 'cand-011', name: '杨磊', stage: '技术面试', lastMessage: '面试体验很好，期待后续结果', unread: 0, time: '14:20', avatar: '', needReply: false },
]

const chatData: Record<string, ChatMessage[]> = {
  'conv-1': [
    { role: 'hr', content: '张先生你好，恭喜通过技术一面，我们想安排二面。', time: '14:00' },
    { role: 'candidate', content: '谢谢！请问大概什么时间？', time: '14:10' },
    { role: 'hr', content: '明天下午2点，面试官是孙总（技术VP），主要聊架构设计和团队协作。', time: '14:15' },
    { role: 'candidate', content: '好的，我明天下午2点方便参加二面', time: '14:30' },
    { role: 'hr', content: '已确认，会议链接稍后发送到您邮箱。', time: '14:32' },
    { role: 'candidate', content: '收到，谢谢！', time: '14:35' },
  ],
  'conv-2': [
    { role: 'hr', content: '刘女士你好，感谢你投递高级前端工程师岗位。我们已收到你的简历。', time: '10:00' },
    { role: 'candidate', content: '好的，请问大概什么时候能有面试安排？', time: '10:05' },
    { role: 'hr', content: '我们正在评估中，预计本周内会有回复。', time: '10:10' },
    { role: 'candidate', content: '请问面试结果什么时候出？', time: '10:15' },
  ],
  'conv-3': [
    { role: 'hr', content: '陈先生你好，经过综合评估，我们非常希望你能加入我们的后端团队。', time: '08:30' },
    { role: 'candidate', content: '非常感谢认可！', time: '08:45' },
    { role: 'hr', content: 'Offer已发送到你的邮箱，薪资32K/月+年终奖，期待你的回复。', time: '09:00' },
    { role: 'candidate', content: '收到Offer，我考虑一下', time: '09:15' },
  ],
  'conv-4': [
    { role: 'hr', content: '王女士你好，你的产品经理岗位面试已安排在本周五上午10点。', time: '16:30' },
    { role: 'candidate', content: '我准备好了，随时可以面试', time: '16:45' },
  ],
  'conv-5': [
    { role: 'hr', content: '孙女士你好，一面已通过，我们正在安排二面时间。', time: '14:30' },
    { role: 'candidate', content: '好的，请问二面具体是哪位面试官？', time: '15:00' },
  ],
  'conv-6': [
    { role: 'candidate', content: '您好，我是周鹏飞，对贵司AI算法工程师岗位非常感兴趣。', time: '09:00' },
    { role: 'hr', content: '你好周先生，已收到你的简历，AI初筛正在评估中。', time: '09:15' },
    { role: 'candidate', content: '我之前在商汤科技做计算机视觉，目前也在关注LLM方向', time: '09:20' },
    { role: 'candidate', content: '我对贵司的AI岗位非常感兴趣', time: '09:30' },
  ],
  'conv-7': [
    { role: 'hr', content: '吴女士你好，面试前能否提供一份最新的作品集？', time: '10:30' },
    { role: 'candidate', content: '作品集已发送到您邮箱', time: '11:00' },
    { role: 'hr', content: '收到，非常出色的作品！期待明天的面试。', time: '11:15' },
  ],
  'conv-8': [
    { role: 'hr', content: '冯先生你好，恭喜通过所有面试环节！我们准备向你发放Offer。', time: '11:00' },
    { role: 'candidate', content: '太好了！请问具体的薪资待遇是怎样的？', time: '11:15' },
    { role: 'hr', content: '28K/月+年终奖+期权，具体详情已发到邮箱。', time: '11:20' },
    { role: 'candidate', content: '薪资方面是否还有商量的空间？', time: '11:30' },
  ],
  'conv-9': [
    { role: 'hr', content: '徐女士你好，感谢你投递数据分析师岗位。', time: '09:30' },
    { role: 'candidate', content: '方便安排下周的电话面试吗？', time: '09:45' },
  ],
  'conv-10': [
    { role: 'hr', content: '杨先生你好，技术面试安排在明天上午10点。', time: '14:00' },
    { role: 'candidate', content: '面试体验很好，期待后续结果', time: '14:20' },
  ],
}

const aiSuggestions: Record<string, { summary: string; replies: string[]; inviteDraft: string }> = {
  'conv-1': {
    summary: '张明远已确认二面时间（明天14:00），建议发送正式面试邀请邮件。',
    replies: ['好的，明天下午2点的会议链接已发送到您的邮箱，请注意查收。', '期待明天的面试，如有任何问题请随时联系我。'],
    inviteDraft: '张先生你好，\n\n确认你已参加明天（5月31日）下午2:00的技术二面，面试官为孙总（技术VP）。\n\n会议链接：https://meeting.example.com/int-002\n\n请提前5分钟进入会议室，祝面试顺利！',
  },
  'conv-2': {
    summary: '刘思琪等待面试安排中，建议尽快安排HR初筛面试。',
    replies: ['刘女士你好，简历评估已完成，我们想安排一次电话面试，请问本周四下午方便吗？', '感谢你的耐心等待，我们已安排HR初筛面试，时间待确认后会尽快通知你。'],
    inviteDraft: '',
  },
  'conv-3': {
    summary: '陈浩然已收到Offer正在考虑，建议关注回复时限（3个工作日）。',
    replies: ['陈先生，Offer的有效期到本周五，如有任何疑问可以随时联系我讨论。', '关于Offer内容，我们可以安排一次电话沟通来详细解答你的疑问。'],
    inviteDraft: '',
  },
  'conv-4': {
    summary: '王芳已确认面试，状态良好。建议发送面试确认邮件。',
    replies: ['好的，面试确认邮件已发送，请查收。如有任何变化请提前告知。', '期待周五的面试！面试前建议了解一下我们的HR SaaS产品线。'],
    inviteDraft: '',
  },
  'conv-5': {
    summary: '孙佳宁询问二面面试官信息，建议尽快告知并安排面试。',
    replies: ['孙女士，二面的面试官是王建国（产品总监），主要考察产品思维和设计策略。', '二面时间暂定本周五下午2点，面试官是王建国（产品总监），请确认时间是否方便。'],
    inviteDraft: '',
  },
  'conv-6': {
    summary: '周鹏飞对AI岗位兴趣浓厚，但需评估CV方向转LLM的匹配度。',
    replies: ['周先生你好，感谢你的关注。我们正在评估你的简历，预计2天内会有回复。', '关于LLM方向的转型意愿，我们可以在面试中详细探讨。请先完成一份在线技术评估。'],
    inviteDraft: '',
  },
  'conv-7': {
    summary: '吴晓燕已提交作品集，作品质量高。面试安排在明天。',
    replies: ['吴女士，你的作品集质量很高，特别是设计系统部分。期待明天的面试！', '已确认作品集收到，面试照常进行。'],
    inviteDraft: '',
  },
  'conv-8': {
    summary: '冯宇航正在谈判薪资，当前Offer 28K，有一定上调空间（建议不超过30K）。',
    replies: ['冯先生，理解你的期望。我们可以安排一次电话沟通，详细讨论薪资方案。', '关于薪资，我们可以考虑调整到29K/月，但需要增加一年锁定期。你看如何？'],
    inviteDraft: '',
  },
  'conv-9': {
    summary: '徐婉清希望安排电话面试，建议尽快确认时间。',
    replies: ['徐女士，我们安排下周二下午3点进行电话面试，请确认是否方便。', '好的，我已记录你的面试偏好，稍后HR同事会联系你确认具体时间。'],
    inviteDraft: '',
  },
  'conv-10': {
    summary: '杨磊面试反馈积极，等待最终评估结果。',
    replies: ['杨先生，感谢你参加面试，评估结果预计3个工作日内通知。', '面试反馈将在本周内发出，感谢你的耐心。'],
    inviteDraft: '',
  },
}

const stageColorMap: Record<string, 'blue' | 'purple' | 'green' | 'orange' | 'cyan' | 'red'> = {
  '技术面试': 'blue',
  'HR初筛': 'cyan',
  'Offer阶段': 'green',
  '二面安排': 'purple',
  'AI初筛': 'orange',
}

export default function CommunicationPage() {
  const [selectedConv, setSelectedConv] = useState('conv-1')
  const [inputText, setInputText] = useState('')
  const [aiStreaming, setAiStreaming] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)
  const chatAreaRef = useRef<HTMLDivElement>(null)
  const needReplyRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  const currentConv = conversations.find(c => c.id === selectedConv)!
  const currentMessages = chatData[selectedConv] || []
  const currentAi = aiSuggestions[selectedConv]

  // Page enter animation
  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Chat bubble stagger on conversation switch
  useGSAP(() => {
    if (!chatAreaRef.current) return
    const bubbles = chatAreaRef.current.querySelectorAll('.chat-bubble')
    gsap.fromTo(
      bubbles,
      { autoAlpha: 0, y: 15, scale: 0.95 },
      { autoAlpha: 1, y: 0, scale: 1, stagger: 0.06, duration: 0.35, ease: 'back.out(1.2)' }
    )
  }, { scope: chatAreaRef, dependencies: [selectedConv] })

  // Breathing animation for need-reply items
  useGSAP(() => {
    needReplyRefs.current.forEach((el) => {
      gsap.to(el, {
        boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)',
        repeat: -1,
        yoyo: true,
        duration: 1.5,
        ease: 'sine.inOut',
      })
    })
  }, { scope: pageRef })

  const handleInsertReply = useCallback((text: string) => {
    setInputText(text)
  }, [])

  const handleSend = useCallback(() => {
    if (inputText.trim()) {
      setInputText('')
    }
  }, [inputText])

  const handleAiSuggest = useCallback(() => {
    setAiStreaming(true)
    setTimeout(() => setAiStreaming(false), 3000)
  }, [])

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col">
      <div className="page-enter-item">
        <PageHeader title="候选人沟通" subtitle="管理候选人消息，AI助手智能推荐回复" />
      </div>

      <div className="page-enter-item flex-1 grid grid-cols-12 gap-4 min-h-0">
        {/* Left: Conversation List */}
        <div className="col-span-3 flex flex-col gap-2 overflow-y-auto pr-1">
          {conversations.map(conv => {
            const isActive = conv.id === selectedConv
            const stageColor = stageColorMap[conv.stage] || 'blue'
            return (
              <div
                key={conv.id}
                ref={(el) => {
                  if (el && conv.needReply) needReplyRefs.current.set(conv.id, el)
                }}
                onClick={() => setSelectedConv(conv.id)}
                className={`
                  relative rounded-xl p-3 cursor-pointer transition-all duration-200
                  ${isActive
                    ? 'bg-blue-500/15 border border-blue-500/30'
                    : 'bg-white/[0.03] border border-white/5 hover:bg-white/[0.06]'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
                    {conv.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white truncate">{conv.name}</span>
                      <span className="text-[10px] text-gray-500">{conv.time}</span>
                    </div>
                    <div className="mt-0.5">
                      <GlowBadge variant={stageColor} size="sm">{conv.stage}</GlowBadge>
                    </div>
                    <p className="mt-1 text-xs text-gray-400 truncate">{conv.lastMessage}</p>
                  </div>
                  {conv.unread > 0 && (
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {conv.unread}
                    </span>
                  )}
                </div>
                {conv.needReply && (
                  <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                )}
              </div>
            )
          })}
        </div>

        {/* Center: Chat Window */}
        <GlassCard className="col-span-5 flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
              {currentConv.name[0]}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{currentConv.name}</p>
              <p className="text-[11px] text-gray-500">{currentConv.stage}</p>
            </div>
          </div>

          {/* Messages */}
          <div ref={chatAreaRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {currentMessages.map((msg, i) => (
              <div
                key={i}
                className={`chat-bubble flex ${msg.role === 'hr' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'candidate' && (
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center text-white text-xs mr-2 mt-1">
                    <User size={14} />
                  </div>
                )}
                <div
                  className={`
                    max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm
                    ${msg.role === 'hr'
                      ? 'bg-blue-500/20 text-blue-100 rounded-br-md'
                      : 'bg-white/[0.06] text-gray-200 rounded-bl-md'
                    }
                  `}
                >
                  <p>{msg.content}</p>
                  <p className="mt-1 text-[10px] text-gray-500 text-right">{msg.time}</p>
                </div>
                {msg.role === 'hr' && (
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs ml-2 mt-1">
                    HR
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-white/10">
            <div className="flex items-end gap-2">
              <textarea
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder="输入消息..."
                rows={2}
                className="flex-1 bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 resize-none focus:outline-none focus:border-blue-500/50"
              />
              <NeonButton size="sm" onClick={handleSend}>
                <Send size={14} />
              </NeonButton>
            </div>
          </div>
        </GlassCard>

        {/* Right: AI Agent Panel */}
        <div className="col-span-4 flex flex-col gap-4">
          <GlassCard className="p-4 flex-1 overflow-y-auto">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-purple-400" />
              <h3 className="text-sm font-semibold text-white">AI 沟通助手</h3>
            </div>

            {/* Status Summary */}
            <div className="bg-white/[0.03] rounded-xl p-3 mb-4 border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={12} className="text-gray-400" />
                <span className="text-xs text-gray-400">候选人状态总结</span>
              </div>
              <p className="text-sm text-gray-200 leading-relaxed">{currentAi.summary}</p>
            </div>

            {/* Recommended Replies */}
            <div className="mb-4">
              <p className="text-xs text-gray-400 mb-2">推荐回复</p>
              <div className="space-y-2">
                {currentAi.replies.map((reply, i) => (
                  <div
                    key={i}
                    className="bg-white/[0.03] rounded-lg p-3 border border-white/5 hover:border-blue-500/30 transition-colors group cursor-pointer"
                    onClick={() => handleInsertReply(reply)}
                  >
                    <p className="text-xs text-gray-300 leading-relaxed">{reply}</p>
                    <button
                      className="mt-2 text-[10px] text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      一键插入
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Interview Invite Draft */}
            {currentAi.inviteDraft && (
              <div className="mb-4">
                <p className="text-xs text-gray-400 mb-2">面试邀约草稿</p>
                <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                  <AIStreamingText
                    text={currentAi.inviteDraft}
                    speed={20}
                    isStreaming={aiStreaming}
                  />
                  <div className="mt-3 flex gap-2">
                    <NeonButton size="sm" variant="secondary" onClick={() => handleInsertReply(currentAi.inviteDraft)}>
                      一键插入
                    </NeonButton>
                    <NeonButton size="sm" variant="ghost" onClick={handleAiSuggest}>
                      <MessageSquare size={12} /> 重新生成
                    </NeonButton>
                  </div>
                </div>
              </div>
            )}

            {/* AI Insights */}
            <div className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-xl p-3 border border-purple-500/20">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={12} className="text-purple-400" />
                <span className="text-xs text-purple-300">AI 洞察</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                {currentConv.needReply
                  ? '该候选人正在等待回复，建议尽快响应以保持候选人积极性。'
                  : '当前对话进展良好，无需立即操作。'}
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
