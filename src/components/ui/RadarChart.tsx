import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

interface RadarItem {
  label: string;
  value: number; // 0-100
}

interface RadarChartProps {
  items: RadarItem[];
  size?: number;
}

export default function RadarChart({ items, size = 200 }: RadarChartProps) {
  const polygonRef = useRef<SVGPolygonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const center = size / 2;
  const maxRadius = size / 2 - 30;
  const levels = 4;
  const angleStep = (2 * Math.PI) / items.length;

  // Convert polar to cartesian
  const polarToCartesian = (angle: number, radius: number) => ({
    x: center + radius * Math.cos(angle - Math.PI / 2),
    y: center + radius * Math.sin(angle - Math.PI / 2),
  });

  // Grid points for each level
  const getGridPoints = (level: number) => {
    const r = (maxRadius / levels) * level;
    return items
      .map((_, i) => {
        const p = polarToCartesian(i * angleStep, r);
        return `${p.x},${p.y}`;
      })
      .join(' ');
  };

  // Data polygon points
  const getDataPoints = () => {
    return items
      .map((item, i) => {
        const r = (item.value / 100) * maxRadius;
        const p = polarToCartesian(i * angleStep, r);
        return `${p.x},${p.y}`;
      })
      .join(' ');
  };

  // Full polygon for stroke animation
  const fullPoints = items
    .map((_, i) => {
      const p = polarToCartesian(i * angleStep, maxRadius);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  const perimeter = items.length * 2 * maxRadius;

  useGSAP(
    () => {
      if (!polygonRef.current || !svgRef.current) return;

      // Polygon fill animation
      gsap.fromTo(
        polygonRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: 'power2.out', delay: 0.3 }
      );

      // Animate data polygon scaling from center
      gsap.fromTo(
        polygonRef.current,
        { transformOrigin: '50% 50%', scale: 0 },
        { scale: 1, duration: 1, ease: 'back.out(1.2)', delay: 0.1 }
      );

      // Grid line fade-in
      const grids = svgRef.current.querySelectorAll('.grid-line');
      gsap.fromTo(
        grids,
        { autoAlpha: 0 },
        { autoAlpha: 1, stagger: 0.05, duration: 0.4, ease: 'power2.out' }
      );

      // Axis lines
      const axes = svgRef.current.querySelectorAll('.axis-line');
      gsap.fromTo(
        axes,
        { strokeDashoffset: perimeter, strokeDasharray: perimeter },
        {
          strokeDashoffset: 0,
          stagger: 0.06,
          duration: 0.6,
          ease: 'power2.out',
        }
      );
    },
    { scope: svgRef, dependencies: [items.length] }
  );

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="overflow-visible"
    >
      <defs>
        <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.15" />
        </linearGradient>
        <filter id="radarGlow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Grid levels */}
      {Array.from({ length: levels }, (_, level) => (
        <polygon
          key={level}
          points={getGridPoints(level + 1)}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={1}
          className="grid-line"
        />
      ))}

      {/* Axis lines */}
      {items.map((_, i) => {
        const p = polarToCartesian(i * angleStep, maxRadius);
        return (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={p.x}
            y2={p.y}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={1}
            className="axis-line"
          />
        );
      })}

      {/* Data area */}
      <polygon
        ref={polygonRef}
        points={getDataPoints()}
        fill="url(#radarFill)"
        stroke="#818cf8"
        strokeWidth={2}
        strokeLinejoin="round"
        filter="url(#radarGlow)"
      />

      {/* Data points */}
      {items.map((item, i) => {
        const r = (item.value / 100) * maxRadius;
        const p = polarToCartesian(i * angleStep, r);
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={3.5}
            fill="#818cf8"
            stroke="#1a1b23"
            strokeWidth={2}
          />
        );
      })}

      {/* Labels */}
      {items.map((item, i) => {
        const p = polarToCartesian(i * angleStep, maxRadius + 18);
        return (
          <text
            key={i}
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#9ca3af"
            fontSize={11}
          >
            {item.label}
          </text>
        );
      })}
    </svg>
  );
}
