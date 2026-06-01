import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useGsapCountUp } from '@/hooks/useGsapCountUp';

gsap.registerPlugin(useGSAP);

interface ProgressRingProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
}

export default function ProgressRing({
  value,
  size = 80,
  strokeWidth = 6,
  color = '#6366f1',
}: ProgressRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const percentRef = useRef<HTMLElement>(null);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useGSAP(
    () => {
      if (!circleRef.current) return;
      const target = circumference - (value / 100) * circumference;
      gsap.fromTo(
        circleRef.current,
        { strokeDashoffset: circumference },
        {
          strokeDashoffset: target,
          duration: 1.4,
          ease: 'power2.out',
          delay: 0.2,
        }
      );
    },
    { scope: circleRef, dependencies: [value, circumference] }
  );

  useGsapCountUp(percentRef, { endValue: value, duration: 1.2 });

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
        style={{ filter: `drop-shadow(0 0 6px ${color}40)` }}
      >
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      {/* Center percentage */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span ref={percentRef} className="text-sm font-bold text-white">
          0
        </span>
        <span className="text-[10px] text-gray-400">%</span>
      </div>
    </div>
  );
}
