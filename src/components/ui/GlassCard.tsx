import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover3D?: boolean;
  glowBorder?: boolean;
}

export default function GlassCard({
  children,
  className = '',
  hover3D = false,
  glowBorder = false,
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!cardRef.current) return;
      const el = cardRef.current;

      // Hover scale + shadow
      const onEnter = () => {
        gsap.to(el, {
          scale: 1.02,
          boxShadow: '0 8px 40px rgba(99, 102, 241, 0.15)',
          duration: 0.35,
          ease: 'power2.out',
        });
      };
      const onLeave = () => {
        gsap.to(el, {
          scale: 1,
          boxShadow: '0 0 0 rgba(0,0,0,0)',
          rotationX: 0,
          rotationY: 0,
          duration: 0.4,
          ease: 'power2.out',
        });
      };

      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);

      // 3D tilt
      if (hover3D) {
        el.style.perspective = '1000px';
        el.style.transformStyle = 'preserve-3d';

        const onMove = (e: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const rotateY = ((x - centerX) / centerX) * 8;
          const rotateX = ((centerY - y) / centerY) * 8;

          gsap.to(el, {
            rotationX: rotateX,
            rotationY: rotateY,
            duration: 0.3,
            ease: 'power2.out',
          });
        };

        el.addEventListener('mousemove', onMove);
        return () => {
          el.removeEventListener('mouseenter', onEnter);
          el.removeEventListener('mouseleave', onLeave);
          el.removeEventListener('mousemove', onMove);
        };
      }

      return () => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      };
    },
    { scope: cardRef, dependencies: [hover3D] }
  );

  return (
    <div
      ref={cardRef}
      className={`
        relative overflow-hidden rounded-2xl
        bg-white/5 backdrop-blur-xl border border-white/10
        ${glowBorder ? 'glow-border' : ''}
        ${className}
      `}
      style={{ willChange: 'transform' }}
    >
      {/* Glow border gradient overlay */}
      {glowBorder && (
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
}
