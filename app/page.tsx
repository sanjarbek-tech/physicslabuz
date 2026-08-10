import { Navbar } from "@/components/layout/Navbar"
import { Hero } from "@/components/landing/Hero"
import { Features } from "@/components/landing/Features"
import { AISection } from "@/components/landing/AISection"
import { Experiments } from "@/components/landing/Experiments"
import { CTA } from "@/components/landing/CTA"
import { Footer } from "@/components/landing/Footer"

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <section id="features">
          <Features />
        </section>
        <AISection />
        <Experiments />
        <CTA />
      </main>
      <Footer />
    </>
  )
}
