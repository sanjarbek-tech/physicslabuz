"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { Logo } from "@/components/brand/Logo"

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur border-b border-[#E2E8F0] shadow-sm"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <Logo size="sm" />

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink href="#experiments">Tajribalar</NavLink>
          <NavLink href="#features">Imkoniyatlar</NavLink>
          <NavLink href="/lab">Laboratoriya</NavLink>
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-[#64748B] hover:text-[#0B1220] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#F8FAFC]"
          >
            Kirish
          </Link>
          <Link
            href="/register"
            className="inline-flex h-8 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white transition-all hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Bepul boshlash
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden size-9 flex items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC] transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg viewBox="0 0 16 16" fill="none" className="size-4">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" fill="none" className="size-4">
              <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-6 py-4 flex flex-col gap-3">
          <MobileNavLink href="#experiments" onClick={() => setMobileOpen(false)}>
            Tajribalar
          </MobileNavLink>
          <MobileNavLink href="/lab" onClick={() => setMobileOpen(false)}>
            Laboratoriya
          </MobileNavLink>
          <div className="flex flex-col gap-2 pt-3 border-t border-[#E2E8F0]">
            <Link
              href="/login"
              className="text-sm font-medium text-center text-[#64748B] py-2 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Kirish
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold text-center text-white py-2 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Bepul boshlash
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-sm font-medium text-[#64748B] hover:text-[#0B1220] transition-colors"
    >
      {children}
    </Link>
  )
}

function MobileNavLink({
  href,
  children,
  onClick,
}: {
  href: string
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      className="text-sm font-medium text-[#0B1220] py-2 hover:text-[#2563EB] transition-colors"
      onClick={onClick}
    >
      {children}
    </Link>
  )
}
