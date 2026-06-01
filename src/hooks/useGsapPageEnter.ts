import { useEffect, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(useGSAP)

export function useGsapPageEnter(containerRef: React.RefObject<HTMLElement | null>) {
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      const targets = containerRef.current?.querySelectorAll('.page-enter-item')
      if (!targets || targets.length === 0) return

      gsap.from(targets, {
        y: 30,
        autoAlpha: 0,
        stagger: 0.08,
        duration: prefersReduced ? 0 : 0.5,
        ease: 'power2.out',
      })
    },
    { scope: containerRef, dependencies: [prefersReduced] },
  )
}
