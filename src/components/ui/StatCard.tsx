import { useRef, type ReactNode } from 'react';
import { useGsapCountUp } from '@/hooks/useGsapCountUp';
import GlassCard from './GlassCard';

interface StatCardProps {
  label: string;
  value: number;
  icon: ReactNode;
  change?: string;
  suffix?: string;
}

export default function StatCard({
  label,
  value,
  icon,
  change,
  suffix = '',
}: StatCardProps) {
  const valueRef = useRef<HTMLElement>(null);
  useGsapCountUp(valueRef, { endValue: value, duration: 1.5 });

  const isPositive = change && change.startsWith('+');
  const isNegative = change && change.startsWith('-');

  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-400 truncate">{label}</p>
          <div className="mt-2 flex items-baseline gap-1">
            <span ref={valueRef} className="text-3xl font-bold text-white">
              0
            </span>
            {suffix && (
              <span className="text-sm text-gray-400">{suffix}</span>
            )}
          </div>
          {change && (
            <p
              className={`mt-1 text-xs font-medium ${
                isPositive
                  ? 'text-green-400'
                  : isNegative
                    ? 'text-red-400'
                    : 'text-gray-400'
              }`}
            >
              {isPositive && (
                <span className="inline-block mr-0.5">&#9650;</span>
              )}
              {isNegative && (
                <span className="inline-block mr-0.5">&#9660;</span>
              )}
              {change}
            </p>
          )}
        </div>
        <div className="flex-shrink-0 ml-3">
          <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400">
            {icon}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
