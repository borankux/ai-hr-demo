import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

gsap.registerPlugin(useGSAP);

interface Step {
  title: string;
  description?: string;
  icon?: ReactNode;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
}

export default function Stepper({ steps, currentStep }: StepperProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const nodes = containerRef.current.querySelectorAll('.step-node');
      const lines = containerRef.current.querySelectorAll('.step-line-fill');

      nodes.forEach((node, i) => {
        gsap.fromTo(
          node,
          { autoAlpha: 0, scale: 0.5 },
          { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.4)', delay: i * 0.1 }
        );
      });

      lines.forEach((line, i) => {
        if (i <= currentStep) {
          gsap.fromTo(
            line,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.4, ease: 'power2.out', delay: i * 0.1 + 0.2 }
          );
        }
      });
    },
    { scope: containerRef, dependencies: [currentStep] }
  );

  return (
    <div ref={containerRef} className="w-full">
      <div className="flex items-start">
        {steps.map((step, i) => {
          const isCompleted = i < currentStep;
          const isCurrent = i === currentStep;

          return (
            <div key={i} className="flex-1 relative">
              <div className="flex flex-col items-center">
                {/* Node */}
                <div
                  className={`
                    step-node relative z-10 flex items-center justify-center
                    w-9 h-9 rounded-full border-2 transition-colors duration-300
                    ${
                      isCompleted
                        ? 'bg-gradient-to-br from-blue-500 to-purple-500 border-transparent'
                        : isCurrent
                          ? 'bg-blue-500/20 border-blue-400'
                          : 'bg-white/5 border-white/10'
                    }
                  `}
                >
                  {/* Pulse animation for current step */}
                  {isCurrent && (
                    <span className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-40" />
                  )}
                  {step.icon ? (
                    <span className="text-white [&_svg]:w-4 [&_svg]:h-4">{step.icon}</span>
                  ) : (
                    <span
                      className={`text-xs font-bold ${
                        isCompleted || isCurrent ? 'text-white' : 'text-gray-500'
                      }`}
                    >
                      {i + 1}
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <div className="mt-2 text-center">
                  <p
                    className={`text-xs font-medium ${
                      isCompleted || isCurrent ? 'text-white' : 'text-gray-500'
                    }`}
                  >
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="mt-0.5 text-[10px] text-gray-500">{step.description}</p>
                  )}
                </div>
              </div>

              {/* Connecting line */}
              {i < steps.length - 1 && (
                <div className="absolute top-[18px] left-[calc(50%+18px)] right-[calc(-50%+18px)] h-[2px] bg-white/10">
                  <div
                    className={`step-line-fill absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-purple-500 ${
                      i < currentStep ? 'w-full' : i === currentStep ? 'w-1/2' : 'w-0'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
