"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Logo } from "@/components/brand/Logo"
import type { Experiment } from "@/lib/circuit/experiments"
import type { User } from "@/types/auth"

interface Props {
  experiment: Experiment | null
  onSave: () => void
  onReset: () => void
  onAnalyze: () => void
  saving: boolean
  user: User | null
}

export function LabHeader({
  experiment,
  onSave,
  onReset,
  onAnalyze,
  saving,
  user,
}: Props) {
  const router = useRouter()
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  return (
    <header className="h-14 flex-shrink-0 flex items-center justify-between px-4 border-b border-[#E2E8F0] bg-white z-20">
      {/* Left: logo + experiment name */}
      <div className="flex items-center gap-4">
        <Logo size="sm" />
        <div className="w-px h-5 bg-[#E2E8F0]" />
        <div className="flex items-center gap-2">
          {experiment ? (
            <>
              <span className="text-xs font-medium text-[#64748B]">
                Lab {String(experiment.order).padStart(2, "0")}
              </span>
              <span className="text-xs text-[#CBD5E1]">—</span>
              <span className="text-sm font-semibold text-[#0B1220]">
                {experiment.title}
              </span>
            </>
          ) : (
            <span className="text-sm font-semibold text-[#0B1220]">Erkin Laboratoriya</span>
          )}
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        {/* Reset */}
        <button
          onClick={onReset}
          className="h-8 inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0B1220] transition-colors border border-transparent hover:border-[#E2E8F0]"
          title="Sxemani qayta tiklash"
        >
          <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
            <path d="M2 8a6 6 0 0 1 10.5-4M14 8a6 6 0 0 1-10.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M12 4h2.5V1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Qayta tiklash
        </button>

        {/* Save */}
        <button
          onClick={onSave}
          disabled={saving}
          className="h-8 inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0B1220] transition-colors border border-[#E2E8F0] disabled:opacity-50"
          title="Sxemani saqlash"
        >
          <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
            <path d="M12 14H4a1 1 0 01-1-1V3a1 1 0 011-1h6l3 3v8a1 1 0 01-1 1z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M5 14V9h6v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M5 2v3h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {saving ? "Saqlanmoqda…" : "Saqlash"}
        </button>

        {/* AI Analyze */}
        <button
          onClick={onAnalyze}
          className="h-8 inline-flex items-center gap-1.5 rounded-lg bg-[#EFF6FF] px-3 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] transition-colors border border-[#BFDBFE]"
          title="AI bilan tahlil qilish"
        >
          <span className="text-sm leading-none">✨</span>
          AI Tahlili
        </button>

        {/* Separator */}
        <div className="w-px h-5 bg-[#E2E8F0]" />

        {/* User menu */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="size-8 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-xs font-bold text-[#2563EB] hover:bg-[#DBEAFE] transition-colors"
              aria-label="User menu"
              aria-expanded={userMenuOpen}
            >
              {user.firstName[0]}{user.lastName[0]}
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 top-10 z-20 w-48 rounded-xl border border-[#E2E8F0] bg-white shadow-lg shadow-black/5 overflow-hidden">
                  <div className="px-3 py-2 border-b border-[#E2E8F0]">
                    <div className="text-xs font-semibold text-[#0B1220]">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="text-xs text-[#64748B] truncate">{user.email}</div>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/"
                      className="flex items-center px-3 py-2 text-xs text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0B1220] transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Bosh sahifa
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center px-3 py-2 text-xs text-[#EF4444] hover:bg-[#FFF1F2] transition-colors"
                    >
                      Chiqish
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="h-8 inline-flex items-center rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#1d4ed8] transition-colors"
          >
            Kirish
          </Link>
        )}
      </div>
    </header>
  )
}
