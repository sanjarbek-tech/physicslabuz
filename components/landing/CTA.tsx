import Link from "next/link"

export function CTA() {
  return (
    <section className="py-24 border-t border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-8">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
              Tajribaga tayyormisiz?
            </p>
            <h2 className="text-3xl lg:text-5xl font-bold text-[#0B1220] tracking-tight leading-tight">
              Keyingi tajribangizni bir bosishda boshlang.
            </h2>
            <p className="text-base text-[#64748B] leading-relaxed mt-2">
              Fizikani tajribalar bilan o&apos;rganing.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-[#2563EB] px-8 text-sm font-semibold text-white transition-all hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
            >
              Boshlash
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
