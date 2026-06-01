import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { TimelineEvent } from '@/types';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface TimelineProps {
  items: TimelineEvent[];
}

const typeColors: Record<TimelineEvent['type'], string> = {
  candidate_entered: 'bg-blue-500',
  interview_scheduled: 'bg-purple-500',
  ai_report: 'bg-cyan-500',
  offer_update: 'bg-green-500',
};

const typeGlow: Record<TimelineEvent['type'], string> = {
  candidate_entered: 'shadow-[0_0_10px_rgba(59,130,246,0.5)]',
  interview_scheduled: 'shadow-[0_0_10px_rgba(168,85,247,0.5)]',
  ai_report: 'shadow-[0_0_10px_rgba(6,182,212,0.5)]',
  offer_update: 'shadow-[0_0_10px_rgba(34,197,94,0.5)]',
};

export default function Timeline({ items }: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      const elements = containerRef.current.querySelectorAll('.timeline-item');
      gsap.set(elements, { autoAlpha: 0, x: -20 });

      ScrollTrigger.batch(elements, {
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            x: 0,
            stagger: 0.1,
            duration: 0.5,
            ease: 'power2.out',
          });
        },
        start: 'top 85%',
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative pl-8">
      {/* Vertical line */}
      <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-blue-500/50 via-purple-500/50 to-transparent" />

      <div className="space-y-6">
        {items.map((item) => {
          const dotColor = typeColors[item.type] || 'bg-gray-500';
          const glowColor = typeGlow[item.type] || '';

          return (
            <div key={item.id} className="timeline-item relative flex gap-4">
              {/* Dot */}
              <div
                className={`
                  absolute -left-8 top-1
                  w-3 h-3 rounded-full ${dotColor} ${glowColor}
                  ring-2 ring-[#1a1b23]
                `}
              />

              {/* Content */}
              <div className="flex-1 min-w-0 bg-white/[0.03] rounded-xl p-4 border border-white/5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-1 text-xs text-gray-400 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <span className="flex-shrink-0 text-[11px] text-gray-500 whitespace-nowrap">
                    {item.timestamp}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
