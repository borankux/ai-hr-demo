import { useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

gsap.registerPlugin(useGSAP)

export default function AppLayout() {
  const location = useLocation()
  const contentRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' },
        )
      }
    },
    { scope: contentRef, dependencies: [location.pathname] },
  )

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-dark-900">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main ref={contentRef} className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
