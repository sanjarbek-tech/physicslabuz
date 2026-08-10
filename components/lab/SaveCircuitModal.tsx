"use client"

import { useState } from "react"

interface Props {
  onSave: (name: string, description: string) => void
  onCancel: () => void
  saving: boolean
  error: string | null
  defaultName?: string
}

export function SaveCircuitModal({
  onSave,
  onCancel,
  saving,
  error,
  defaultName = "Mening sxemam",
}: Props) {
  const [name, setName] = useState(defaultName)
  const [description, setDescription] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim()) {
      onSave(name.trim(), description.trim())
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onCancel}
      />
      {/* Modal */}
      <div className="relative w-full max-w-sm mx-4 rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl shadow-black/10 overflow-hidden">
        <div className="px-5 pt-5 pb-4">
          <h2 className="text-base font-bold text-[#0B1220] mb-1">Sxemani saqlash</h2>
          <p className="text-xs text-[#64748B] mb-4">
            Sxemangizni hisobingizga saqlash uchun nom bering.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#0B1220]">Nom</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="masalan: LED Sxemasi"
                maxLength={100}
                autoFocus
                className="h-9 rounded-lg border border-[#E2E8F0] px-3 text-sm text-[#0B1220] placeholder:text-[#94A3B8] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#0B1220]">
                Tavsif{" "}
                <span className="font-normal text-[#94A3B8]">(ixtiyoriy)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bu sxema haqida izohlar…"
                maxLength={500}
                rows={2}
                className="rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#0B1220] placeholder:text-[#94A3B8] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all resize-none"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-[#FFF1F2] border border-[#FECDD3] px-3 py-2 text-xs text-[#EF4444]">
                {error}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 h-9 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] transition-colors"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="flex-1 h-9 rounded-lg bg-[#2563EB] text-sm font-semibold text-white hover:bg-[#1d4ed8] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? "Saqlanmoqda…" : "Saqlash"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
