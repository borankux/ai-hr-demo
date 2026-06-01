import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

gsap.registerPlugin(useGSAP)

export function useGsapModal(isOpen: boolean) {
  const modalRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (!modalRef.current) return

      if (isOpen) {
        gsap.fromTo(
          modalRef.current,
          { scale: 0.9, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(1.7)' },
        )
      } else {
        gsap.to(modalRef.current, {
          scale: 0.9,
          autoAlpha: 0,
          duration: 0.2,
          ease: 'power2.in',
        })
      }
    },
    { scope: modalRef, dependencies: [isOpen] },
  )

  return modalRef
}
