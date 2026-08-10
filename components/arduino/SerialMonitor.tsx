"use client"

import { useEffect, useRef } from "react"

interface Props {
  output: string[]
  onClear: () => void
}

export function SerialMonitor({ output, onClear }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new output
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [output])

  return (
    <div className="flex flex-col border-t border-[#E2E8F0]" style={{ height: "180px" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#E2E8F0] flex-shrink-0 bg-[#F8FAFC]">
        <div className="flex items-center gap-1.5">
          <svg viewBox="0 0 16 16" fill="none" className="size-3.5 text-[#64748B]">
            <rect x="1" y="3" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M4 6l2 2-2 2M8 10h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-[10px] font-semibold text-[#64748B]">Serial Monitor</span>
          {output.length > 0 && (
            <span className="text-[9px] bg-[#E2E8F0] text-[#64748B] rounded px-1 py-0.5 font-mono">
              {output.length}
            </span>
          )}
        </div>
        <button
          onClick={onClear}
          className="text-[9px] text-[#94A3B8] hover:text-[#64748B] transition-colors px-1.5 py-0.5 rounded hover:bg-[#E2E8F0]"
        >
          Tozalash
        </button>
      </div>

      {/* Output */}
      <div className="flex-1 overflow-y-auto bg-[#0F172A] px-2 py-1.5 font-mono text-[10px] leading-relaxed">
        {output.length === 0 ? (
          <div className="text-[#334155] flex items-center gap-1 mt-1">
            <span>{">"}</span>
            <span>Serial.begin() keyin chiqish ko&apos;rinadi</span>
          </div>
        ) : (
          output.map((line, i) => (
            <div key={i} className="flex gap-2 text-[#94A3B8]">
              <span className="text-[#1e40af] select-none">{`${i + 1}`.padStart(3, " ")}</span>
              <span className="text-[#E2E8F0] break-all">{line}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
