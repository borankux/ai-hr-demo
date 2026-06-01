import {
  Navbar,
  Hero,
  SolutionsOverview,
  PainPoints,
  ProcessFlow,
  DemoEntry,
  Footer,
} from '@/components/landing'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-900">
      <Navbar />
      <Hero />
      <SolutionsOverview />
      <PainPoints />
      <ProcessFlow />
      <DemoEntry />
      <Footer />
    </div>
  )
}
