import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function useGsapScrollReveal() {
  const containerRef = useRef<HTMLDivElement>(null)
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (prefersReduced || !containerRef.current) return

      const elements = containerRef.current.querySelectorAll('.scroll-reveal')

      gsap.set(elements, { autoAlpha: 0, y: 30 })

      ScrollTrigger.batch(elements, {
        onEnter: (batch) => {
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            stagger: 0.1,
            duration: 0.6,
            ease: 'power2.out',
          })
        },
        start: 'top 85%',
      })
    },
    { scope: containerRef, dependencies: [prefersReduced] },
  )

  return containerRef
}
