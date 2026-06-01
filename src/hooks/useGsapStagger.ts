import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

interface Options {
  stagger?: number
  y?: number
  duration?: number
  delay?: number
  selector?: string
}

export function useGsapStagger(options: Options = {}) {
  const { stagger = 0.08, y = 30, duration = 0.5, delay = 0, selector = '.stagger-item' } = options
  const containerRef = useRef<HTMLDivElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(() => {
    if (prefersReduced) return
    gsap.from(selector, {
      y,
      autoAlpha: 0,
      stagger,
      duration,
      delay,
      ease: 'power2.out',
    })
  }, { scope: containerRef, dependencies: [prefersReduced] })

  return containerRef
}
