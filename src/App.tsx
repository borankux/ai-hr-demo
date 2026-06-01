import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'

// Public pages
const Landing = lazy(() => import('@/pages/Landing'))
const Solutions = lazy(() => import('@/pages/Solutions'))
const Login = lazy(() => import('@/pages/Login'))

// App pages
const Dashboard = lazy(() => import('@/pages/app/Dashboard'))
const Jobs = lazy(() => import('@/pages/app/Jobs'))
const Candidates = lazy(() => import('@/pages/app/Candidates'))
const Assistant = lazy(() => import('@/pages/app/Assistant'))
const Pipeline = lazy(() => import('@/pages/app/Pipeline'))
const Communication = lazy(() => import('@/pages/app/Communication'))
const Interviews = lazy(() => import('@/pages/app/Interviews'))
const InterviewCopilot = lazy(() => import('@/pages/app/InterviewCopilot'))
const Onboarding = lazy(() => import('@/pages/app/Onboarding'))
const Employees = lazy(() => import('@/pages/app/Employees'))
const Probation = lazy(() => import('@/pages/app/Probation'))
const Policy = lazy(() => import('@/pages/app/Policy'))
const Performance = lazy(() => import('@/pages/app/Performance'))
const Offboarding = lazy(() => import('@/pages/app/Offboarding'))
const Settings = lazy(() => import('@/pages/app/Settings'))

function LoadingSpinner() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-dark-900">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-dark-600 border-t-neon-blue" />
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/solutions" element={<Solutions />} />
        <Route path="/login" element={<Login />} />

        {/* App routes */}
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="candidates" element={<Candidates />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="communication" element={<Communication />} />
          <Route path="interviews" element={<Interviews />} />
          <Route path="interview-copilot" element={<InterviewCopilot />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="employees" element={<Employees />} />
          <Route path="probation" element={<Probation />} />
          <Route path="policy" element={<Policy />} />
          <Route path="performance" element={<Performance />} />
          <Route path="offboarding" element={<Offboarding />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
