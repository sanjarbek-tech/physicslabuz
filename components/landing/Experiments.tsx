import Link from "next/link"
import { EXPERIMENTS } from "@/lib/circuit/experiments"

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: "Boshlang'ich",
  intermediate: "O'rta",
  advanced: "Murakkab",
}

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: "text-[#22C55E] bg-[#F0FDF4] border-[#BBF7D0]",
  intermediate: "text-[#F59E0B] bg-[#FFFBEB] border-[#FDE68A]",
  advanced: "text-[#EF4444] bg-[#FFF1F2] border-[#FECDD3]",
}

export function Experiments() {
  return (
    <section id="experiments" className="py-24 border-t border-[#E2E8F0] bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-3">
            Tajribalar
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B1220] tracking-tight leading-tight">
            Asoslardan boshlang.
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            Sakkizta ehtiyotkorlik bilan ishlab chiqilgan tajribalar sizni oddiy sxemalardan murakkab tamoyillargacha olib boradi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {EXPERIMENTS.map((exp) => (
            <Link
              key={exp.id}
              href={`/lab?experiment=${exp.id}`}
              className="group flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-5 transition-all hover:border-[#BFDBFE] hover:shadow-md hover:shadow-[#2563EB]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <div className="flex items-start justify-between">
                <span className="text-2xl font-bold text-[#E2E8F0] font-mono leading-none">
                  {String(exp.order).padStart(2, "0")}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${DIFFICULTY_COLOR[exp.difficulty]}`}
                >
                  {DIFFICULTY_LABEL[exp.difficulty]}
                </span>
              </div>
              <div>
                <div className="text-sm font-semibold text-[#0B1220] mb-1 group-hover:text-[#2563EB] transition-colors">
                  {exp.shortTitle}
                </div>
                <div className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                  {exp.description}
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mt-auto pt-2">
                {exp.requiredComponents.slice(0, 3).map((comp, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 text-[10px] text-[#64748B] capitalize"
                  >
                    {comp}
                  </span>
                ))}
                {exp.requiredComponents.length > 3 && (
                  <span className="inline-flex items-center rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 text-[10px] text-[#64748B]">
                    +{exp.requiredComponents.length - 3}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
