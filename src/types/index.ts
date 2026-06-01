// ============================================================
// AI HR Demo - TypeScript Type Definitions
// ============================================================

// --- Role & Status Enums ---

export type Role = 'hr_admin' | 'interviewer' | 'department_head' | 'employee'

export type JobStatus = 'draft' | 'active' | 'paused' | 'closed'

export type CandidateStage =
  | 'new_resume'
  | 'ai_screening'
  | 'hr_screening'
  | 'tech_interview'
  | 'second_interview'
  | 'offer'
  | 'onboarded'
  | 'rejected'
  | 'talent_pool'

export type RiskLevel = 'low' | 'medium' | 'high'

// --- Domain Interfaces ---

export interface Job {
  id: string
  title: string
  department: string
  hiringManager: string
  headcount: number
  currentCandidates: number
  status: JobStatus
  description: string
  requirements: string[]
  createdAt: string
}

export interface Candidate {
  id: string
  name: string
  targetJobId: string
  stage: CandidateStage
  matchScore: number
  riskLevel: RiskLevel
  lastCommunicationTime: string
  source: string
  tags: string[]
  avatar: string
  education: string
  workExperience: string
  skills: string[]
  summary: string
}

export interface Interview {
  id: string
  candidateId: string
  jobId: string
  round: number
  interviewer: string
  scheduledAt: string
  duration: number
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  meetingLink: string
  feedback: string
}

export interface Employee {
  id: string
  name: string
  department: string
  position: string
  hireDate: string
  manager: string
  status: 'probation' | 'active' | 'resigned'
  contractEnd: string
  avatar: string
}

export interface Offer {
  id: string
  candidateId: string
  jobId: string
  salary: number
  approvalStatus: string
  offerStatus: string
  expectedOnboardDate: string
  createdAt: string
}

export interface Approval {
  id: string
  applicantId: string
  type: 'leave' | 'expense' | 'overtime' | 'confirmation' | 'transfer' | 'resignation'
  currentApprover: string
  status: 'pending' | 'approved' | 'rejected'
  submittedAt: string
}

export interface TimelineEvent {
  id: string
  type: 'candidate_entered' | 'interview_scheduled' | 'ai_report' | 'offer_update'
  title: string
  description: string
  timestamp: string
}

export interface Communication {
  id: string
  candidateId: string
  messages: {
    role: 'hr' | 'candidate' | 'ai'
    content: string
    timestamp: string
    channel?: 'email' | 'wechat' | 'linkedin' | 'phone'
  }[]
}

export interface PolicyQA {
  question: string
  answer: string
  source: string
}

export interface PipelineColumn {
  id: CandidateStage
  title: string
  candidates: Candidate[]
}

export interface StatItem {
  label: string
  value: number
  icon: string
  change?: string
}
