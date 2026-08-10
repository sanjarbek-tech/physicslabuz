"use client"

import type { ComponentType } from "@/types/circuit"
import { COMPONENT_CONFIGS } from "@/types/circuit"

const TOOLBAR_ITEMS: ComponentType[] = [
  "battery",
  "led",
  "resistor",
  "capacitor",
  "switch",
  "diode",
  "motor",
  "lamp",
  "arduino",
]

interface Props {
  onAdd: (type: ComponentType) => void
  selectedType: ComponentType | null
}

function ComponentIcon({ type }: { type: ComponentType }) {
  switch (type) {
    case "battery":
      return (
        <svg viewBox="0 0 32 20" fill="none" className="w-8 h-5">
          <line x1="9" y1="3" x2="9" y2="17" stroke="#0B1220" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="15" y1="6" x2="15" y2="14" stroke="#0B1220" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="21" y1="3" x2="21" y2="17" stroke="#0B1220" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="27" y1="6" x2="27" y2="14" stroke="#0B1220" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="0" y1="10" x2="9" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
          <line x1="15" y1="10" x2="21" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
          <line x1="27" y1="10" x2="32" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
        </svg>
      )
    case "led":
      return (
        <svg viewBox="0 0 32 20" fill="none" className="w-8 h-5">
          <line x1="0" y1="10" x2="8" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
          <polygon points="8,3 8,17 22,10" fill="#FB923C" opacity="0.8"/>
          <line x1="22" y1="3" x2="22" y2="17" stroke="#0B1220" strokeWidth="2"/>
          <line x1="22" y1="10" x2="32" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
          <line x1="24" y1="2" x2="27" y2="0" stroke="#FB923C" strokeWidth="1"/>
          <line x1="26" y1="5" x2="30" y2="4" stroke="#FB923C" strokeWidth="1"/>
        </svg>
      )
    case "resistor":
      return (
        <svg viewBox="0 0 32 14" fill="none" className="w-8 h-4">
          <line x1="0" y1="7" x2="5" y2="7" stroke="#0B1220" strokeWidth="1.5"/>
          <rect x="5" y="2" width="22" height="10" rx="2" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="1.5"/>
          <polyline points="8,7 10,3 13,11 16,3 19,11 22,3 25,7" fill="none" stroke="#92400E" strokeWidth="1.2" strokeLinejoin="round"/>
          <line x1="27" y1="7" x2="32" y2="7" stroke="#0B1220" strokeWidth="1.5"/>
        </svg>
      )
    case "capacitor":
      return (
        <svg viewBox="0 0 32 20" fill="none" className="w-8 h-5">
          <line x1="0" y1="10" x2="13" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
          <line x1="13" y1="2" x2="13" y2="18" stroke="#0B1220" strokeWidth="3" strokeLinecap="round"/>
          <line x1="19" y1="2" x2="19" y2="18" stroke="#0B1220" strokeWidth="2" strokeLinecap="round"/>
          <line x1="19" y1="10" x2="32" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
        </svg>
      )
    case "switch":
      return (
        <svg viewBox="0 0 32 16" fill="none" className="w-8 h-4">
          <line x1="0" y1="8" x2="8" y2="8" stroke="#0B1220" strokeWidth="1.5"/>
          <circle cx="8" cy="8" r="2" fill="#0B1220"/>
          <line x1="8" y1="8" x2="20" y2="2" stroke="#0B1220" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="24" cy="8" r="2" fill="#0B1220"/>
          <line x1="24" y1="8" x2="32" y2="8" stroke="#0B1220" strokeWidth="1.5"/>
        </svg>
      )
    case "diode":
      return (
        <svg viewBox="0 0 32 20" fill="none" className="w-8 h-5">
          <line x1="0" y1="10" x2="8" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
          <polygon points="8,3 8,17 22,10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.5"/>
          <line x1="22" y1="3" x2="22" y2="17" stroke="#0B1220" strokeWidth="2"/>
          <line x1="22" y1="10" x2="32" y2="10" stroke="#0B1220" strokeWidth="1.5"/>
        </svg>
      )
    case "motor":
      return (
        <svg viewBox="0 0 32 24" fill="none" className="w-8 h-6">
          <line x1="0" y1="12" x2="7" y2="12" stroke="#0B1220" strokeWidth="1.5"/>
          <circle cx="16" cy="12" r="9" fill="#F8FAFC" stroke="#0B1220" strokeWidth="1.5"/>
          <text x="16" y="16" fontSize="8" fontWeight="700" fill="#0B1220" textAnchor="middle">M</text>
          <line x1="25" y1="12" x2="32" y2="12" stroke="#0B1220" strokeWidth="1.5"/>
        </svg>
      )
    case "lamp":
      return (
        <svg viewBox="0 0 32 24" fill="none" className="w-8 h-6">
          <line x1="0" y1="12" x2="7" y2="12" stroke="#0B1220" strokeWidth="1.5"/>
          <circle cx="16" cy="12" r="9" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.5"/>
          <line x1="11" y1="7" x2="21" y2="17" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="21" y1="7" x2="11" y2="17" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="25" y1="12" x2="32" y2="12" stroke="#0B1220" strokeWidth="1.5"/>
        </svg>
      )
    case "arduino":
      return (
        <svg viewBox="0 0 36 24" fill="none" className="w-9 h-6">
          <rect x="2" y="2" width="32" height="20" rx="3" fill="#1e3a1e" stroke="#166534" strokeWidth="1.2"/>
          {/* Digital pin stubs top */}
          {[5,8,11,14,17,20,23,26,29].map((x, i) => (
            <line key={i} x1={x} y1="2" x2={x} y2="0" stroke="#22C55E" strokeWidth="1.2"/>
          ))}
          {/* Analog pin stubs bottom */}
          {[8,11,14,17,20,23].map((x, i) => (
            <line key={i} x1={x} y1="22" x2={x} y2="24" stroke="#4ade80" strokeWidth="1.2"/>
          ))}
          {/* Power stub right */}
          <line x1="34" y1="7" x2="36" y2="7" stroke="#EF4444" strokeWidth="1.5"/>
          <line x1="34" y1="12" x2="36" y2="12" stroke="#64748B" strokeWidth="1.5"/>
          <line x1="34" y1="17" x2="36" y2="17" stroke="#F59E0B" strokeWidth="1.5"/>
          {/* Label */}
          <text x="18" y="14" fontSize="5" fill="#22C55E" textAnchor="middle" fontFamily="monospace" fontWeight="700">
            UNO
          </text>
        </svg>
      )
    default:
      return null
  }
}

export function ComponentToolbar({ onAdd, selectedType }: Props) {
  return (
    <div className="h-16 flex-shrink-0 flex items-center justify-center px-4 border-t border-[#E2E8F0] bg-white z-10">
      <div className="flex items-center gap-1">
        {TOOLBAR_ITEMS.map((type) => {
          const config = COMPONENT_CONFIGS[type]
          const isSelected = selectedType === type
          return (
            <button
              key={type}
              onClick={() => onAdd(type)}
              className={`group flex flex-col items-center gap-1 rounded-xl px-3 py-2 transition-all hover:bg-[#F0F9FF] hover:border-[#BFDBFE] border ${
                isSelected
                  ? "bg-[#EFF6FF] border-[#BFDBFE]"
                  : "border-transparent"
              }`}
              title={`Add ${config.label}`}
              aria-label={`Add ${config.label}`}
            >
              <div className="flex items-center justify-center h-6">
                <ComponentIcon type={type} />
              </div>
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isSelected ? "text-[#2563EB]" : "text-[#64748B] group-hover:text-[#0B1220]"
                }`}
              >
                {config.label}
              </span>
            </button>
          )
        })}
      </div>
      <div className="ml-4 text-xs text-[#CBD5E1] hidden lg:block">
        Qo&apos;yish uchun bosing · Ko&apos;chirish uchun torting · Ulash uchun portlarni bosing
      </div>
    </div>
  )
}
