import { Building2, Users } from 'lucide-react';
import type { Job, JobStatus } from '@/types';
import GlassCard from './GlassCard';
import GlowBadge from './GlowBadge';

interface JobCardProps {
  job: Job;
  onClick?: (job: Job) => void;
}

const statusVariant: Record<JobStatus, 'green' | 'orange' | 'cyan' | 'red'> = {
  active: 'green',
  draft: 'cyan',
  paused: 'orange',
  closed: 'red',
};

const statusLabel: Record<JobStatus, string> = {
  active: 'Active',
  draft: 'Draft',
  paused: 'Paused',
  closed: 'Closed',
};

export default function JobCard({ job, onClick }: JobCardProps) {
  return (
    <GlassCard className="p-5 cursor-pointer group" glowBorder>
      <div onClick={() => onClick?.(job)}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h4 className="text-base font-semibold text-white truncate">
              {job.title}
            </h4>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
              <Building2 size={12} />
              <span>{job.department}</span>
            </div>
          </div>
          <GlowBadge variant={statusVariant[job.status]} size="sm">
            {statusLabel[job.status]}
          </GlowBadge>
        </div>

        {/* Progress */}
        <div className="mt-4 flex items-center gap-2">
          <Users size={14} className="text-gray-500" />
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-400">
                {job.currentCandidates} candidates / {job.headcount} headcount
              </span>
              <span className="text-gray-500">
                {job.headcount > 0
                  ? Math.round((job.currentCandidates / job.headcount) * 100)
                  : 0}
                %
              </span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                style={{
                  width: `${job.headcount > 0 ? Math.min((job.currentCandidates / job.headcount) * 100, 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Requirements count */}
        {job.requirements.length > 0 && (
          <div className="mt-3 text-xs text-gray-500">
            {job.requirements.length} requirements
          </div>
        )}
      </div>
    </GlassCard>
  );
}
