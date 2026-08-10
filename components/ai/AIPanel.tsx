"use client"

import { useState } from "react"
import type { AIAnalysisResult } from "@/types/ai"
import type { CircuitData } from "@/types/circuit"
import type { PhysicsResult } from "@/lib/circuit/engine"
import type { ArduinoSimState } from "@/lib/arduino/types"
import { formatCurrent, formatResistance } from "@/lib/circuit/engine"

interface Props {
  circuit: CircuitData
  physics: PhysicsResult
  experimentId: string
  experimentTitle: string
  arduinoCode?: string
  arduinoState?: ArduinoSimState
  onClose: () => void
}

type PanelState =
  | { status: "idle" }
  | { status: "analyzing" }
  | { status: "done"; result: AIAnalysisResult }
  | { status: "error"; message: string }

export function AIPanel({
  circuit,
  physics,
  experimentId,
  experimentTitle,
  arduinoCode,
  arduinoState,
  onClose,
}: Props) {
  const [state, setState] = useState<PanelState>({ status: "idle" })

  async function analyze() {
    setState({ status: "analyzing" })
    try {
      const res = await fetch("/api/ai/analyze-circuit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experiment: experimentId,
          experimentTitle,
          circuit,
          physics,
          arduinoCode,
          arduinoState,
        }),
      })
      const json = await res.json()

      if (!res.ok) {
        setState({ status: "error", message: json.error || "Tahlil amalga oshmadi." })
        return
      }

      setState({ status: "done", result: json.analysis })
    } catch {
      setState({ status: "error", message: "Tarmoq xatosi. Qayta urinib ko'ring." })
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm">✨</span>
          <span className="text-sm font-semibold text-[#0B1220]">AI Fizika Yordamchisi</span>
        </div>
        <button
          onClick={onClose}
          className="size-7 flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0B1220] transition-colors"
          aria-label="AI panelini yopish"
        >
          <svg viewBox="0 0 16 16" fill="none" className="size-4">
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
        {/* Always show physics readout */}
        <PhysicsReadout physics={physics} circuit={circuit} />

        {/* AI state */}
        {state.status === "idle" && (
          <div className="text-center py-4">
            <p className="text-xs text-[#64748B] mb-4 leading-relaxed">
              AI fizika o&apos;qituvchisidan sxemangiz haqida fikr olish uchun &quot;Tahlil qilish&quot; tugmasini bosing.
            </p>
            <button
              onClick={analyze}
              disabled={circuit.components.length === 0}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white transition-all hover:bg-[#1d4ed8] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Tahlil qilish
            </button>
          </div>
        )}

        {state.status === "analyzing" && (
          <div className="flex flex-col items-center gap-3 py-6">
            <div className="size-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-[#64748B]">Sxemangiz tahlil qilinmoqda…</p>
          </div>
        )}

        {state.status === "error" && (
          <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-3">
            <div className="text-xs font-semibold text-[#EF4444] mb-1">Tahlil amalga oshmadi</div>
            <div className="text-xs text-[#EF4444]">{state.message}</div>
            <button
              onClick={() => setState({ status: "idle" })}
              className="mt-3 text-xs font-medium text-[#EF4444] underline"
            >
              Qayta urinish
            </button>
          </div>
        )}

        {state.status === "done" && (
          <AIResult result={state.result} onRetry={() => setState({ status: "idle" })} />
        )}
      </div>
    </div>
  )
}

function PhysicsReadout({
  physics,
  circuit,
}: {
  physics: PhysicsResult
  circuit: CircuitData
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
        Sxema Holati
      </div>

      {/* Component statuses */}
      <div className="flex flex-col gap-1.5">
        {circuit.components.length === 0 ? (
          <div className="text-xs text-[#94A3B8]">Komponentlar yo&apos;q.</div>
        ) : (
          circuit.components.map((comp) => {
            const state = physics.componentStates[comp.id]
            const isActive = state?.active ?? false
            const hasWarning =
              !isActive && physics.circuitComplete
            const isOk = isActive

            return (
              <div key={comp.id} className="flex items-center gap-2 text-xs">
                <span
                  className={
                    isOk
                      ? "text-[#22C55E]"
                      : hasWarning
                        ? "text-[#F59E0B]"
                        : "text-[#94A3B8]"
                  }
                >
                  {isOk ? "✓" : hasWarning ? "⚠" : "○"}
                </span>
                <span className="text-[#0B1220] capitalize font-medium">
                  {comp.type}
                </span>
                {comp.type === "resistor" && (
                  <span className="text-[#64748B]">
                    ({comp.properties.resistance ?? 330}Ω)
                  </span>
                )}
                {comp.type === "battery" && (
                  <span className="text-[#64748B]">
                    ({comp.properties.voltage ?? 9}V)
                  </span>
                )}
                {comp.type === "switch" && (
                  <span className={comp.properties.open !== false ? "text-[#F59E0B]" : "text-[#22C55E]"}>
                    — {comp.properties.open !== false ? "ochiq" : "yopiq"}
                  </span>
                )}
              </div>
            )
          })
        )}
      </div>

      <div className="h-px bg-[#E2E8F0]" />

      {/* Measurements */}
      <div className="grid grid-cols-3 gap-2">
        <Metric
          label="Kuchlanish"
          value={`${physics.batteryVoltage} V`}
          highlight={physics.batteryVoltage > 0}
        />
        <Metric
          label="Tok"
          value={formatCurrent(physics.currentA)}
          highlight={physics.currentA > 0}
        />
        <Metric
          label="Qarshilik"
          value={formatResistance(physics.totalResistanceOhm)}
          highlight={isFinite(physics.totalResistanceOhm)}
        />
      </div>

      {/* Errors/warnings */}
      {physics.errors.map((e, i) => (
        <div
          key={i}
          className="rounded-lg bg-[#FFF1F2] border border-[#FECDD3] px-3 py-2 text-xs text-[#EF4444]"
        >
          {e}
        </div>
      ))}
      {physics.warnings.map((w, i) => (
        <div
          key={i}
          className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 text-xs text-[#92400E]"
        >
          {w}
        </div>
      ))}
    </div>
  )
}

function Metric({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight: boolean
}) {
  return (
    <div
      className={`rounded-xl border px-2 py-2 text-center transition-all ${
        highlight
          ? "bg-[#EFF6FF] border-[#BFDBFE]"
          : "bg-[#F8FAFC] border-[#E2E8F0]"
      }`}
    >
      <div className={`text-xs font-bold ${highlight ? "text-[#1D4ED8]" : "text-[#0B1220]"}`}>
        {value}
      </div>
      <div className="text-[10px] text-[#64748B]">{label}</div>
    </div>
  )
}

function AIResult({
  result,
  onRetry,
}: {
  result: AIAnalysisResult
  onRetry: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Score */}
      <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3">
        <div
          className={`size-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
            result.correct
              ? "bg-[#F0FDF4] text-[#22C55E]"
              : "bg-[#FFF1F2] text-[#EF4444]"
          }`}
        >
          {result.score}
        </div>
        <div>
          <div className="text-xs font-semibold text-[#0B1220]">
            {result.correct ? "Sxema to'g'ri!" : "Hali to'g'ri emas"}
          </div>
          <div className="text-xs text-[#64748B] leading-relaxed mt-0.5">
            {result.summary}
          </div>
        </div>
      </div>

      {/* Component statuses from AI */}
      {result.componentStatus.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
            AI Baholash
          </div>
          {result.componentStatus.map((cs, i) => (
            <div key={i} className="flex items-start gap-2 text-xs">
              <span
                className={
                  cs.status === "ok"
                    ? "text-[#22C55E] mt-0.5"
                    : cs.status === "warning"
                      ? "text-[#F59E0B] mt-0.5"
                      : "text-[#EF4444] mt-0.5"
                }
              >
                {cs.status === "ok" ? "✓" : "⚠"}
              </span>
              <div>
                <span className="font-medium text-[#0B1220]">{cs.name}: </span>
                <span className="text-[#64748B]">{cs.message}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mistakes */}
      {result.mistakes.length > 0 && (
        <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-3">
          <div className="text-xs font-semibold text-[#EF4444] mb-1.5">Topilgan xatolar</div>
          <ul className="flex flex-col gap-1">
            {result.mistakes.map((m, i) => (
              <li key={i} className="text-xs text-[#EF4444] flex gap-1.5">
                <span>•</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3">
          <div className="text-xs font-semibold text-[#1D4ED8] mb-1.5">Tavsiyalar</div>
          <ul className="flex flex-col gap-1">
            {result.recommendations.map((r, i) => (
              <li key={i} className="text-xs text-[#1D4ED8] flex gap-1.5">
                <span>→</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next step */}
      {result.nextStep && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <div className="text-xs font-semibold text-[#64748B] mb-1">Keyingi tajriba</div>
          <div className="text-xs text-[#0B1220] leading-relaxed">{result.nextStep}</div>
        </div>
      )}

      <button
        onClick={onRetry}
        className="text-xs font-medium text-[#2563EB] hover:underline text-left"
      >
        Qayta tahlil qilish
      </button>
    </div>
  )
}
