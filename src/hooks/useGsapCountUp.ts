import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(useGSAP)

interface UseGsapCountUpOptions {
  endValue: number
  duration?: number
  decimals?: number
}

export function useGsapCountUp(
  ref: React.RefObject<HTMLElement | null>,
  options: UseGsapCountUpOptions,
) {
  const { endValue, duration = 1.5, decimals = 0 } = options
  const prefersReduced = usePrefersReducedMotion()

  useGSAP(
    () => {
      if (!ref.current) return

      if (prefersReduced) {
        ref.current.textContent = endValue.toFixed(decimals)
        return
      }

      const obj = { val: 0 }
      gsap.to(obj, {
        val: endValue,
        duration,
        ease: 'power2.out',
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = decimals > 0
              ? obj.val.toFixed(decimals)
              : String(Math.round(obj.val))
          }
        },
      })
    },
    { scope: ref, dependencies: [endValue, duration, decimals, prefersReduced] },
  )
}
