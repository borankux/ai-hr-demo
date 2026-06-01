import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

gsap.registerPlugin(useGSAP)

export function useGsapDrawer(isOpen: boolean) {
  const drawerRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!drawerRef.current) return

      if (isOpen) {
        gsap.fromTo(
          drawerRef.current,
          { xPercent: 100, autoAlpha: 0 },
          { xPercent: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' },
        )
      } else {
        gsap.to(drawerRef.current, {
          xPercent: 100,
          autoAlpha: 0,
          duration: 0.3,
          ease: 'power3.in',
        })
      }
    },
    { scope: drawerRef, dependencies: [isOpen] },
  )

  return drawerRef
}
