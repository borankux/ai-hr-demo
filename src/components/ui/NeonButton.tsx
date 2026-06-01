import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

interface NeonButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  className?: string;
  href?: string;
}

const sizeClasses = {
  sm: 'px-4 py-1.5 text-sm',
  md: 'px-6 py-2.5 text-sm',
  lg: 'px-8 py-3.5 text-base',
};

const variantClasses = {
  primary:
    'bg-gradient-to-r from-blue-500 to-purple-500 text-white border border-transparent hover:shadow-[0_0_24px_rgba(99,102,241,0.4)]',
  secondary:
    'bg-transparent text-blue-400 border border-blue-500/50 hover:border-blue-400 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]',
  ghost:
    'bg-transparent text-gray-300 border border-transparent hover:bg-white/5 hover:text-white',
};

export default function NeonButton({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  className = '',
  href,
}: NeonButtonProps) {
  const btnRef = useRef<HTMLElement>(null);
  const shineRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = btnRef.current;
      if (!el) return;

      const onEnter = () => {
        gsap.to(el, { scale: 1.03, duration: 0.25, ease: 'power2.out' });
        // Shine sweep
        if (shineRef.current) {
          gsap.fromTo(
            shineRef.current,
            { x: '-100%' },
            { x: '100%', duration: 0.6, ease: 'power1.inOut' }
          );
        }
      };

      const onLeave = () => {
        gsap.to(el, { scale: 1, duration: 0.3, ease: 'power2.out' });
      };

      const onPress = () => {
        gsap.fromTo(el, { scale: 1.03 }, { scale: 0.97, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.inOut' });
      };

      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
      el.addEventListener('mousedown', onPress);

      return () => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
        el.removeEventListener('mousedown', onPress);
      };
    },
    { scope: btnRef }
  );

  const classes = `
    relative inline-flex items-center justify-center gap-2
    rounded-xl font-medium cursor-pointer overflow-hidden
    transition-colors duration-200 select-none
    ${sizeClasses[size]}
    ${variantClasses[variant]}
    ${className}
  `;

  const content = (
    <>
      {/* Shine sweep line */}
      <span
        ref={shineRef}
        className="pointer-events-none absolute inset-0 -translate-x-full"
        aria-hidden="true"
      >
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] w-full" />
      </span>
      <span className="relative z-10">{children}</span>
    </>
  );

  if (href) {
    return (
      <a ref={btnRef as React.RefObject<HTMLAnchorElement>} href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button ref={btnRef as React.RefObject<HTMLButtonElement>} onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
