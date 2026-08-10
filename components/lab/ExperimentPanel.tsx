"use client"

import type { Experiment } from "@/lib/circuit/experiments"
import type { CircuitData } from "@/types/circuit"
import type { PhysicsResult } from "@/lib/circuit/engine"

interface Props {
  experiment: Experiment
  physics: PhysicsResult
  circuit: CircuitData
  onClose: () => void
}

const DIFFICULTY_COLOR = {
  beginner: "text-[#22C55E] bg-[#F0FDF4] border-[#BBF7D0]",
  intermediate: "text-[#F59E0B] bg-[#FFFBEB] border-[#FDE68A]",
  advanced: "text-[#EF4444] bg-[#FFF1F2] border-[#FECDD3]",
}

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: "Boshlang'ich",
  intermediate: "O'rta",
  advanced: "Murakkab",
}

export function ExperimentPanel({ experiment, physics, circuit, onClose }: Props) {
  const hasRequired = experiment.requiredComponents.reduce(
    (acc: Record<string, number>, comp) => {
      acc[comp] = (acc[comp] ?? 0) + 1
      return acc
    },
    {},
  )

  const currentCounts = circuit.components.reduce(
    (acc: Record<string, number>, comp) => {
      acc[comp.type] = (acc[comp.type] ?? 0) + 1
      return acc
    },
    {},
  )

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[#94A3B8]">
            Lab {String(experiment.order).padStart(2, "0")}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${DIFFICULTY_COLOR[experiment.difficulty]}`}
          >
            {DIFFICULTY_LABEL[experiment.difficulty] ?? experiment.difficulty}
          </span>
        </div>
        <button
          onClick={onClose}
          className="size-6 flex items-center justify-center rounded text-[#94A3B8] hover:text-[#0B1220] hover:bg-[#F8FAFC] transition-colors"
          aria-label="Ko'rsatmalarni yopish"
        >
          <svg viewBox="0 0 12 12" fill="none" className="size-3">
            <path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
        {/* Title + description */}
        <div>
          <h2 className="text-base font-bold text-[#0B1220] mb-1">{experiment.title}</h2>
          <p className="text-xs text-[#64748B] leading-relaxed">{experiment.description}</p>
        </div>

        {/* Goal */}
        <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3">
          <div className="text-xs font-semibold text-[#1D4ED8] mb-1">Maqsad</div>
          <div className="text-xs text-[#1D4ED8] leading-relaxed">{experiment.goal}</div>
        </div>

        {/* Instructions */}
        <div>
          <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide mb-2">
            Ko&apos;rsatmalar
          </div>
          <ol className="flex flex-col gap-2">
            {experiment.instructions.map((step, i) => (
              <li key={i} className="flex gap-2.5 text-xs text-[#0B1220]">
                <span className="size-5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-[#64748B]">
                  {i + 1}
                </span>
                <span className="leading-relaxed pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Components needed */}
        <div>
          <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide mb-2">
            Kerakli komponentlar
          </div>
          <div className="flex flex-col gap-1.5">
            {Object.entries(hasRequired).map(([type, needed]) => {
              const have = currentCounts[type] ?? 0
              const satisfied = have >= needed
              return (
                <div key={type} className="flex items-center gap-2 text-xs">
                  <span className={satisfied ? "text-[#22C55E]" : "text-[#E2E8F0]"}>
                    {satisfied ? "✓" : "○"}
                  </span>
                  <span className={`capitalize ${satisfied ? "text-[#0B1220]" : "text-[#94A3B8]"}`}>
                    {needed > 1 ? `${needed}× ` : ""}{type}
                  </span>
                  {!satisfied && (
                    <span className="ml-auto text-[#94A3B8]">
                      {have}/{needed}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Circuit status */}
        <div>
          <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide mb-2">
            Sxema holati
          </div>
          <div
            className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
              physics.circuitComplete
                ? "bg-[#F0FDF4] border-[#BBF7D0] text-[#22C55E]"
                : "bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8]"
            }`}
          >
            {physics.errors.length > 0
              ? physics.errors[0]
              : physics.warnings.length > 0
                ? physics.warnings[0]
                : physics.circuitComplete
                  ? `Sxema to'liq — ${(physics.currentA * 1000).toFixed(1)} mA tok oqmoqda`
                  : "Sxema to'liq emas"}
          </div>
        </div>
      </div>
    </div>
  )
}
