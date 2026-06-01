import type { ReactNode } from 'react';

interface GlowBadgeProps {
  children: ReactNode;
  variant?: 'blue' | 'purple' | 'cyan' | 'green' | 'orange' | 'red' | 'gray';
  size?: 'sm' | 'md';
}

const variantStyles: Record<string, { bg: string; text: string; shadow: string }> = {
  blue: {
    bg: 'bg-blue-500/20',
    text: 'text-blue-400',
    shadow: '0 0 8px rgba(59,130,246,0.3)',
  },
  purple: {
    bg: 'bg-purple-500/20',
    text: 'text-purple-400',
    shadow: '0 0 8px rgba(168,85,247,0.3)',
  },
  cyan: {
    bg: 'bg-cyan-500/20',
    text: 'text-cyan-400',
    shadow: '0 0 8px rgba(6,182,212,0.3)',
  },
  green: {
    bg: 'bg-green-500/20',
    text: 'text-green-400',
    shadow: '0 0 8px rgba(34,197,94,0.3)',
  },
  orange: {
    bg: 'bg-orange-500/20',
    text: 'text-orange-400',
    shadow: '0 0 8px rgba(249,115,22,0.3)',
  },
  red: {
    bg: 'bg-red-500/20',
    text: 'text-red-400',
    shadow: '0 0 8px rgba(239,68,68,0.3)',
  },
  gray: {
    bg: 'bg-gray-500/20',
    text: 'text-gray-400',
    shadow: '0 0 8px rgba(156,163,175,0.2)',
  },
};

export default function GlowBadge({
  children,
  variant = 'blue',
  size = 'sm',
}: GlowBadgeProps) {
  const style = variantStyles[variant] || variantStyles.blue;
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-full font-medium
        ${style.bg} ${style.text} ${sizeClass}
      `}
      style={{ boxShadow: style.shadow }}
    >
      {children}
    </span>
  );
}
