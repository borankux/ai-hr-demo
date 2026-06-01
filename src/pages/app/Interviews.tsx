import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import PageHeader from '@/components/layout/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import GlowBadge from '@/components/ui/GlowBadge'
import NeonButton from '@/components/ui/NeonButton'
import Drawer from '@/components/ui/Drawer'
import { Calendar, Clock, User, Video, ChevronRight, Sparkles, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import interviews from '@/data/interviews'
import candidates from '@/data/candidates'
import jobs from '@/data/jobs'

gsap.registerPlugin(useGSAP)

const statusMap: Record<string, { label: string; variant: 'blue' | 'green' | 'orange' | 'red' | 'purple' }> = {
  scheduled: { label: '已安排', variant: 'blue' },
  in_progress: { label: '进行中', variant: 'purple' },
  completed: { label: '已完成', variant: 'green' },
  cancelled: { label: '已取消', variant: 'red' },
}

const roundLabels: Record<number, string> = { 1: '技术一面', 2: '技术二面/HR面', 3: '终面' }

const todayInterviews = [
  { id: 'int-002', candidate: '张明远', job: '高级前端工程师', interviewer: '孙总（技术VP）', time: '14:00', duration: 45, status: 'scheduled' },
  { id: 'int-t1', candidate: '林雨晴', job: '数据分析师', interviewer: '张丽华（数据负责人）', time: '10:00', duration: 30, status: 'in_progress' },
  { id: 'int-t2', candidate: '黄志豪', job: 'DevOps工程师', interviewer: '赵工（技术负责人）', time: '15:30', duration: 60, status: 'scheduled' },
  { id: 'int-t3', candidate: '钱文静', job: '高级前端工程师', interviewer: '李雪梅（HR总监）', time: '16:00', duration: 30, status: 'scheduled' },
  { id: 'int-t4', candidate: '孙浩', job: '前端工程师', interviewer: '赵工（技术负责人）', time: '11:00', duration: 60, status: 'completed' },
]

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
]

const availableSlots = ['09:30', '10:00', '14:00', '14:30', '15:30', '16:00', '16:30']

export default function InterviewsPage() {
  const [selectedInterview, setSelectedInterview] = useState<string | null>(null)
  const [showSchedule, setShowSchedule] = useState(false)
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null)
  const [scheduleStep, setScheduleStep] = useState(0)
  const pageRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!pageRef.current) return
    gsap.fromTo(
      pageRef.current.querySelectorAll('.page-enter-item'),
      { autoAlpha: 0, y: 20 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }
    )
  }, { scope: pageRef })

  // Timeline blocks stagger
  useGSAP(() => {
    if (!timelineRef.current) return
    gsap.fromTo(
      timelineRef.current.querySelectorAll('.time-block'),
      { autoAlpha: 0, y: 15, scale: 0.9 },
      { autoAlpha: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.4, ease: 'back.out(1.2)' }
    )
  }, { scope: timelineRef })

  // Available slot highlight animation
  useGSAP(() => {
    if (!showSchedule) return
    const slots = pageRef.current?.querySelectorAll('.slot-available')
    if (!slots?.length) return
    gsap.fromTo(
      slots,
      { autoAlpha: 0, scale: 0.8 },
      { autoAlpha: 1, scale: 1, stagger: 0.05, duration: 0.3, ease: 'power2.out' }
    )
  }, { scope: pageRef, dependencies: [showSchedule] })

  const candidateName = (id: string) => candidates.find(c => c.id === id)?.name || id
  const jobTitle = (id: string) => jobs.find(j => j.id === id)?.title || id
  const selected = interviews.find(i => i.id === selectedInterview)

  return (
    <div ref={pageRef} className="p-6 h-full flex flex-col overflow-y-auto">
      <div className="page-enter-item">
        <PageHeader
          title="面试管理"
          subtitle="今日面试安排与面试流程管理"
          actions={
            <NeonButton onClick={() => { setShowSchedule(true); setScheduleStep(0) }}>
              <Calendar size={16} /> 自动约面
            </NeonButton>
          }
        />
      </div>

      {/* Today's Interview Timeline */}
      <div ref={timelineRef} className="page-enter-item mb-6">
        <h3 className="text-sm font-semibold text-white mb-3">今日面试时间线</h3>
        <div className="relative">
          {/* Horizontal line */}
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10" />
          <div className="flex gap-4 overflow-x-auto pb-2">
            {todayInterviews.map((interview, i) => {
              const statusInfo = statusMap[interview.status]
              return (
                <div key={interview.id} className="time-block flex-shrink-0 w-52 relative">
                  {/* Dot on timeline */}
                  <div className={`w-3 h-3 rounded-full mb-2 ${
                    interview.status === 'completed' ? 'bg-green-500' :
                    interview.status === 'in_progress' ? 'bg-purple-500 animate-pulse' :
                    'bg-blue-500'
                  }`} style={{ boxShadow: `0 0 8px ${
                    interview.status === 'completed' ? 'rgba(34,197,94,0.5)' :
                    interview.status === 'in_progress' ? 'rgba(168,85,247,0.5)' :
                    'rgba(59,130,246,0.5)'
                  }`}} />
                  <GlassCard className="p-3 cursor-pointer" onClick={() => setSelectedInterview(interview.id)}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-500">{interview.time}</span>
                      <GlowBadge variant={statusInfo.variant} size="sm">{statusInfo.label}</GlowBadge>
                    </div>
                    <p className="text-sm font-medium text-white">{interview.candidate}</p>
                    <p className="text-xs text-gray-400 mt-1">{interview.job}</p>
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                      <User size={10} />
                      <span>{interview.interviewer}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                      <Clock size={10} />
                      <span>{interview.duration}分钟</span>
                    </div>
                  </GlassCard>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Interview List Table */}
      <div className="page-enter-item flex-1">
        <h3 className="text-sm font-semibold text-white mb-3">面试记录</h3>
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">候选人</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">岗位</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">轮次</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">面试官</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">状态</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-white/[0.03]">操作</th>
                </tr>
              </thead>
              <tbody>
                {interviews.map(interview => {
                  const statusInfo = statusMap[interview.status]
                  return (
                    <tr key={interview.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 text-gray-200">{candidateName(interview.candidateId)}</td>
                      <td className="px-4 py-3 text-gray-400">{jobTitle(interview.jobId)}</td>
                      <td className="px-4 py-3 text-gray-400">{roundLabels[interview.round] || `第${interview.round}轮`}</td>
                      <td className="px-4 py-3 text-gray-400">{interview.interviewer}</td>
                      <td className="px-4 py-3 text-gray-400">{interview.scheduledAt}</td>
                      <td className="px-4 py-3"><GlowBadge variant={statusInfo.variant} size="sm">{statusInfo.label}</GlowBadge></td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setSelectedInterview(interview.id)}
                          className="text-blue-400 hover:text-blue-300 text-xs flex items-center gap-1"
                        >
                          详情 <ChevronRight size={12} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Interview Detail Drawer */}
      <Drawer
        isOpen={!!selectedInterview}
        onClose={() => setSelectedInterview(null)}
        title="面试详情"
        width="520px"
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">候选人</p>
                <p className="text-sm text-white mt-1">{candidateName(selected.candidateId)}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">岗位</p>
                <p className="text-sm text-white mt-1">{jobTitle(selected.jobId)}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">面试官</p>
                <p className="text-sm text-white mt-1">{selected.interviewer}</p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
                <p className="text-xs text-gray-500">时间</p>
                <p className="text-sm text-white mt-1">{selected.scheduledAt}</p>
              </div>
            </div>

            <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5">
              <p className="text-xs text-gray-500">面试轮次</p>
              <p className="text-sm text-white mt-1">{roundLabels[selected.round] || `第${selected.round}轮`} ({selected.duration}分钟)</p>
            </div>

            {selected.meetingLink && (
              <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5 flex items-center gap-2">
                <Video size={14} className="text-blue-400" />
                <a href={selected.meetingLink} className="text-sm text-blue-400 hover:underline">{selected.meetingLink}</a>
              </div>
            )}

            {selected.feedback && (
              <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-lg p-4 border border-blue-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={14} className="text-blue-400" />
                  <p className="text-xs text-blue-300">面试反馈</p>
                </div>
                <p className="text-sm text-gray-200 leading-relaxed">{selected.feedback}</p>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              {selected.status === 'scheduled' && (
                <>
                  <NeonButton size="sm"><CheckCircle2 size={14} /> 标记完成</NeonButton>
                  <NeonButton size="sm" variant="ghost"><XCircle size={14} /> 取消面试</NeonButton>
                </>
              )}
              {selected.status === 'completed' && !selected.feedback && (
                <NeonButton size="sm"><Loader2 size={14} /> AI生成面评</NeonButton>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Auto Schedule Drawer */}
      <Drawer
        isOpen={showSchedule}
        onClose={() => setShowSchedule(false)}
        title="自动约面"
        width="560px"
      >
        <div className="space-y-4">
          {scheduleStep === 0 && (
            <>
              <p className="text-sm text-gray-400">选择候选人和面试官</p>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">候选人</label>
                  <select className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50">
                    <option value="">请选择候选人</option>
                    {candidates.filter(c => ['tech_interview', 'second_interview', 'hr_screening'].includes(c.stage)).map(c => (
                      <option key={c.id} value={c.id}>{c.name} - {c.stage}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">面试官</label>
                  <select className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50">
                    <option value="">请选择面试官</option>
                    <option value="zhao">赵工（技术负责人）</option>
                    <option value="sun">孙总（技术VP）</option>
                    <option value="lixm">李雪梅（HR总监）</option>
                    <option value="wangjg">王建国（产品总监）</option>
                    <option value="liud">刘设计（设计总监）</option>
                  </select>
                </div>
              </div>
              <NeonButton onClick={() => setScheduleStep(1)}>查看可用时间</NeonButton>
            </>
          )}

          {scheduleStep === 1 && (
            <>
              <p className="text-sm text-gray-400">选择面试时间（绿色为可用时段）</p>
              <div className="grid grid-cols-4 gap-2">
                {timeSlots.map(slot => {
                  const isAvailable = availableSlots.includes(slot)
                  const isSelected = slot === selectedTimeSlot
                  return (
                    <button
                      key={slot}
                      disabled={!isAvailable}
                      onClick={() => isAvailable && setSelectedTimeSlot(slot)}
                      className={`
                        rounded-lg py-2 text-sm font-medium transition-all duration-200
                        ${!isAvailable ? 'bg-white/[0.03] text-gray-600 cursor-not-allowed border border-white/5' :
                          isSelected ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 shadow-[0_0_12px_rgba(59,130,246,0.3)]' :
                          'slot-available bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 cursor-pointer'
                        }
                      `}
                    >
                      {slot}
                    </button>
                  )
                })}
              </div>
              <div className="flex gap-2">
                <NeonButton variant="ghost" onClick={() => setScheduleStep(0)}>返回</NeonButton>
                <NeonButton onClick={() => setScheduleStep(2)} disabled={!selectedTimeSlot}>确认预约</NeonButton>
              </div>
            </>
          )}

          {scheduleStep === 2 && selectedTimeSlot && (
            <div className="text-center py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                <CheckCircle2 size={32} className="text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">面试已安排</h3>
              <div className="bg-white/[0.03] rounded-xl p-4 border border-white/5 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">时间</span>
                  <span className="text-white">2026-05-31 {selectedTimeSlot}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">时长</span>
                  <span className="text-white">60分钟</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">会议链接</span>
                  <span className="text-blue-400">已自动生成</span>
                </div>
              </div>
              <NeonButton className="mt-4" onClick={() => { setShowSchedule(false); setScheduleStep(0) }}>完成</NeonButton>
            </div>
          )}
        </div>
      </Drawer>
    </div>
  )
}
