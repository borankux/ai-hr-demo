import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  Briefcase,
  FileText,
  UserCircle,
  MessageSquare,
  Video,
  Award,
  UserCheck,
  FolderOpen,
  TrendingUp,
  LogOut,
} from 'lucide-react';

gsap.registerPlugin(useGSAP);

interface FlowNode {
  id: string;
  label: string;
  icon: React.ReactNode;
  x: number;
  y: number;
}

const nodes: FlowNode[] = [
  { id: 'job', label: 'Job Opening', icon: <Briefcase size={16} />, x: 50, y: 50 },
  { id: 'resume', label: 'Resume', icon: <FileText size={16} />, x: 200, y: 50 },
  { id: 'candidate', label: 'Candidate', icon: <UserCircle size={16} />, x: 350, y: 50 },
  { id: 'communicate', label: 'Outreach', icon: <MessageSquare size={16} />, x: 500, y: 50 },
  { id: 'interview', label: 'Interview', icon: <Video size={16} />, x: 500, y: 160 },
  { id: 'offer', label: 'Offer', icon: <Award size={16} />, x: 350, y: 160 },
  { id: 'onboard', label: 'Onboard', icon: <UserCheck size={16} />, x: 200, y: 160 },
  { id: 'employee', label: 'Employee', icon: <FolderOpen size={16} />, x: 50, y: 160 },
  { id: 'performance', label: 'Performance', icon: <TrendingUp size={16} />, x: 125, y: 270 },
  { id: 'offboard', label: 'Offboard', icon: <LogOut size={16} />, x: 425, y: 270 },
];

const edges: [string, string][] = [
  ['job', 'resume'],
  ['resume', 'candidate'],
  ['candidate', 'communicate'],
  ['communicate', 'interview'],
  ['interview', 'offer'],
  ['offer', 'onboard'],
  ['onboard', 'employee'],
  ['employee', 'performance'],
  ['performance', 'offboard'],
  ['performance', 'employee'],
];

interface FlowDiagramProps {
  className?: string;
}

export default function FlowDiagram({ className = '' }: FlowDiagramProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const viewBoxWidth = 600;
  const viewBoxHeight = 330;

  useGSAP(
    () => {
      if (!svgRef.current) return;

      // Animate nodes: fade + scale stagger
      const nodeGroups = svgRef.current.querySelectorAll('.flow-node');
      gsap.fromTo(
        nodeGroups,
        { autoAlpha: 0, scale: 0 },
        {
          autoAlpha: 1,
          scale: 1,
          stagger: 0.08,
          duration: 0.5,
          ease: 'back.out(1.4)',
          transformOrigin: '50% 50%',
        }
      );

      // Animate edges: stroke dashoffset flow
      const edgePaths = svgRef.current.querySelectorAll('.flow-edge');
      edgePaths.forEach((path, i) => {
        const length = (path as SVGPathElement).getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.8,
          ease: 'power2.inOut',
          delay: 0.6 + i * 0.05,
        });
      });

      // Pulsing glow on nodes after entrance
      const glows = svgRef.current.querySelectorAll('.flow-node-glow');
      glows.forEach((glow, i) => {
        gsap.fromTo(
          glow,
          { autoAlpha: 0.3 },
          {
            autoAlpha: 0.6,
            duration: 1.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: i * 0.12 + 1,
          }
        );
      });
    },
    { scope: svgRef }
  );

  const getNodeById = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        className="w-full h-auto"
        style={{ maxHeight: '400px' }}
      >
        <defs>
          <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.6" />
          </linearGradient>
          <filter id="nodeGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <radialGradient id="nodeGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#1a1b23" stopOpacity="0.8" />
          </radialGradient>
        </defs>

        {/* Edges */}
        {edges.map(([fromId, toId], i) => {
          const from = getNodeById(fromId);
          const to = getNodeById(toId);
          return (
            <path
              key={`edge-${i}`}
              d={`M${from.x},${from.y} Q${(from.x + to.x) / 2},${(from.y + to.y) / 2 - 10} ${to.x},${to.y}`}
              fill="none"
              stroke="url(#edgeGrad)"
              strokeWidth={1.5}
              className="flow-edge"
              opacity={0.5}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => (
          <g key={node.id} className="flow-node" style={{ transformOrigin: `${node.x}px ${node.y}px` }}>
            {/* Glow circle */}
            <circle
              className="flow-node-glow"
              cx={node.x}
              cy={node.y}
              r={28}
              fill="url(#nodeGrad)"
              stroke="rgba(99,102,241,0.3)"
              strokeWidth={1}
              filter="url(#nodeGlow)"
            />
            {/* Inner circle */}
            <circle
              cx={node.x}
              cy={node.y}
              r={22}
              fill="#1a1b23"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth={1}
            />
            {/* Icon via foreignObject */}
            <foreignObject
              x={node.x - 8}
              y={node.y - 8}
              width={16}
              height={16}
            >
              <div className="flex items-center justify-center w-full h-full text-blue-400">
                {node.icon}
              </div>
            </foreignObject>
            {/* Label */}
            <text
              x={node.x}
              y={node.y + 38}
              textAnchor="middle"
              fill="#9ca3af"
              fontSize={10}
              fontWeight={500}
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
