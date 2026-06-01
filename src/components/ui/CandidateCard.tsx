import { User, GraduationCap } from 'lucide-react';
import type { Candidate, CandidateStage } from '@/types';
import GlassCard from './GlassCard';
import ProgressRing from './ProgressRing';
import GlowBadge from './GlowBadge';

interface CandidateCardProps {
  candidate: Candidate;
  onClick?: (candidate: Candidate) => void;
}

const stageLabels: Record<CandidateStage, string> = {
  new_resume: 'New Resume',
  ai_screening: 'AI Screening',
  hr_screening: 'HR Screening',
  tech_interview: 'Tech Interview',
  second_interview: '2nd Interview',
  offer: 'Offer',
  onboarded: 'Onboarded',
  rejected: 'Rejected',
  talent_pool: 'Talent Pool',
};

const riskVariants: Record<string, 'green' | 'orange' | 'red'> = {
  low: 'green',
  medium: 'orange',
  high: 'red',
};

const stageVariant: Record<string, 'blue' | 'purple' | 'cyan' | 'green' | 'orange' | 'red'> = {
  new_resume: 'blue',
  ai_screening: 'cyan',
  hr_screening: 'purple',
  tech_interview: 'purple',
  second_interview: 'purple',
  offer: 'green',
  onboarded: 'green',
  rejected: 'red',
  talent_pool: 'orange',
};

export default function CandidateCard({ candidate, onClick }: CandidateCardProps) {
  return (
    <GlassCard className="p-4 cursor-pointer group" hover3D>
      <div
        className="flex items-start gap-4"
        onClick={() => onClick?.(candidate)}
      >
        {/* Avatar */}
        <div className="flex-shrink-0 w-11 h-11 rounded-full bg-gradient-to-br from-blue-500/30 to-purple-500/30 flex items-center justify-center border border-white/10 overflow-hidden">
          {candidate.avatar ? (
            <img
              src={candidate.avatar}
              alt={candidate.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <User size={20} className="text-blue-400" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-white truncate">
              {candidate.name}
            </h4>
            <GlowBadge variant={riskVariants[candidate.riskLevel]} size="sm">
              {candidate.riskLevel} risk
            </GlowBadge>
          </div>

          <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
            <GraduationCap size={12} />
            <span className="truncate">{candidate.education}</span>
          </div>

          {/* Tags */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            <GlowBadge variant={stageVariant[candidate.stage] || 'blue'} size="sm">
              {stageLabels[candidate.stage] || candidate.stage}
            </GlowBadge>
            {candidate.source && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-500">
                {candidate.source}
              </span>
            )}
          </div>
        </div>

        {/* Score ring */}
        <div className="flex-shrink-0">
          <ProgressRing value={candidate.matchScore} size={48} strokeWidth={4} />
        </div>
      </div>
    </GlassCard>
  );
}
