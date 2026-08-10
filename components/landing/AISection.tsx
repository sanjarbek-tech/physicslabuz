export function AISection() {
  return (
    <section className="py-24 border-t border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
        {/* Text */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-3">
            AI Yordamchisi
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B1220] tracking-tight leading-tight mb-6">
            Sizning AI laboratoriya yordamchingiz.
          </h2>
          <p className="text-base text-[#64748B] leading-relaxed mb-8">
            Qurib bo&apos;lgach, AIdan sxemangizni tahlil qilishni so&apos;rang.
            U aniq fizika hisob-kitoblarini o&apos;qiydi — kuchlanish, tok, komponent holatlari —
            va sizga haqiqiy, to&apos;g&apos;ri fikr-mulohazalar beradi.
          </p>
          <ul className="flex flex-col gap-3">
            {[
              "Noto'g'ri ulanishlarni aniqlaydi",
              "Natijalar ortidagi fizikani tushuntiradi",
              "Keyingi qadamni tavsiya qiladi",
              "Hech qachon o'lchovlarni ixtiro qilmaydi",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-[#0B1220]">
                <span className="size-5 rounded-full bg-[#EFF6FF] flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 12 12" fill="none" className="size-3">
                    <path d="M2 6l3 3 5-5" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* AI panel mockup */}
        <div className="flex justify-center lg:justify-end">
          <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white shadow-xl shadow-black/5 overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#E2E8F0]">
              <span className="text-sm">✨</span>
              <span className="text-sm font-semibold text-[#0B1220]">AI Fizika Yordamchisi</span>
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col gap-4">
              {/* Status */}
              <div className="flex flex-col gap-2">
                <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
                  Sxema Holati
                </div>
                {[
                  { label: "Batareya (9V)", status: "ok" },
                  { label: "Rezistor (330Ω)", status: "ok" },
                  { label: "LED", status: "ok" },
                  { label: "Kalit", status: "warning", note: "ochiq" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2 text-sm">
                    <span
                      className={
                        item.status === "ok"
                          ? "text-[#22C55E]"
                          : item.status === "warning"
                            ? "text-[#F59E0B]"
                            : "text-[#EF4444]"
                      }
                    >
                      {item.status === "ok" ? "✓" : "⚠"}
                    </span>
                    <span className="text-[#0B1220]">{item.label}</span>
                    {item.note && (
                      <span className="text-[#F59E0B] text-xs">— {item.note}</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="h-px bg-[#E2E8F0]" />

              {/* Measurement */}
              <div className="flex flex-col gap-2">
                <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
                  O&apos;lchovlar
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Kuchlanish", value: "9 V" },
                    { label: "Tok", value: "0 mA" },
                    { label: "R jami", value: "∞ Ω" },
                  ].map((m) => (
                    <div key={m.label} className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-2 text-center">
                      <div className="text-xs font-bold text-[#0B1220]">{m.value}</div>
                      <div className="text-[10px] text-[#64748B]">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-[#E2E8F0]" />

              {/* AI recommendation */}
              <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3">
                <div className="text-xs font-semibold text-[#1D4ED8] mb-1">Tavsiya</div>
                <div className="text-xs text-[#1D4ED8] leading-relaxed">
                  Sxemani yopish va LEDga tok o&apos;tishi uchun kalitni yoping.
                </div>
              </div>

              {/* Score */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#64748B]">Lab bali</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-24 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div className="h-full w-[60%] rounded-full bg-[#F59E0B]" />
                  </div>
                  <span className="text-xs font-semibold text-[#0B1220]">60%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
