const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-5 text-[#2563EB]">
        <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
    title: "Sxema Qurish",
    description:
      "Batareyalar, LEDlar, rezistorlar, kondensatorlar va boshqa komponentlarni interaktiv sxemaga tortib tashlang.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-5 text-[#2563EB]">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "Real Vaqt Simulyatsiyasi",
    description:
      "Deterministik fizika dvigateli qurish jarayonida kuchlanish, tok va qarshilikni darhol hisoblaydi.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-5 text-[#2563EB]">
        <path d="M9 3H5a2 2 0 00-2 2v14a2 2 0 002 2h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9 12h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M12 9v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: "Natijalarni Tushunish",
    description:
      "Sxemangizda nima sodir bo'layotganini aniq ko'ring — LED holati, kalit xatti-harakati, qisqa tutashuv aniqlash va boshqalar.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="size-5 text-[#2563EB]">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 8v4l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "AI Yo'riqnomasi",
    description:
      "AI fizika o'qituvchingiz sxemangizni tahlil qiladi, xatolarni aniqlaydi va keyingi qadamni tavsiya qiladi.",
  },
]

export function Features() {
  return (
    <section className="py-24 border-t border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-xl mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB] mb-3">
            Asosiy Imkoniyatlar
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B1220] tracking-tight leading-tight">
            Siz bilan o&apos;zaro ta&apos;sir qiladigan fizika.
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            Bu yana bir video yoki simulyatsiya emas. Qo&apos;lingiz bilan sxemalar qurasz, farazlarni sinab ko&apos;ring va bevosita tajriba orqali fizikaning asoslarini tushuning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, i) => (
            <div
              key={i}
              className="flex flex-col gap-4"
            >
              <div className="size-10 rounded-xl bg-[#EFF6FF] flex items-center justify-center flex-shrink-0">
                {feature.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0B1220] mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
