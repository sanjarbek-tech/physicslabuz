import Link from "next/link"

export function Hero() {
  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      {/* Background: subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 60% 50%, rgba(37,99,235,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(#0B1220 1px, transparent 1px), linear-gradient(90deg, #0B1220 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative w-full max-w-7xl mx-auto px-6 lg:px-8 py-24 grid lg:grid-cols-2 gap-16 items-center">
        {/* Left column: text */}
        <div className="flex flex-col gap-8">
          {/* Badge */}
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#2563EB] shadow-sm">
            <span className="size-1.5 rounded-full bg-[#06B6D4] animate-pulse" />
            AI Texnologiyasiga Asoslangan Virtual Fizika Laboratoriyasi
          </div>

          {/* Headline */}
          <div className="flex flex-col gap-2">
            <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-[#0B1220] leading-[1.05]">
              Fizika Laboratoriyasi.
              <br />

            </h1>
          </div>

          {/* Subtext */}
          <p className="text-lg text-[#64748B] leading-relaxed max-w-lg">
            Brauzeringizda haqiqiy fizika tajribalarini quring. Sxemalarni sinab ko&apos;ring,
            nima bo&apos;layotganini tushuning va AIdan aqlli fikr-mulohazalar oling.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-3">
            <Link
              href="/lab"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white transition-all hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
            >
              Laboratoriyani boshlash
            </Link>
            <Link
              href="#experiments"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 text-sm font-semibold text-[#0B1220] transition-all hover:bg-[#F8FAFC] hover:border-[#CBD5E1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98]"
            >
              Tajribalarni ko&apos;rish
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-8 pt-2 border-t border-[#E2E8F0]">
            <div>
              <div className="text-xl font-bold text-[#0B1220]">8</div>
              <div className="text-xs text-[#64748B]">Tajriba</div>
            </div>
            <div className="w-px h-8 bg-[#E2E8F0]" />
            <div>
              <div className="text-xl font-bold text-[#0B1220]">8</div>
              <div className="text-xs text-[#64748B]">Komponent</div>
            </div>
            <div className="w-px h-8 bg-[#E2E8F0]" />
            <div>
              <div className="text-xl font-bold text-[#0B1220]">AI</div>
              <div className="text-xs text-[#64748B]">Fizika O&apos;qituvchisi</div>
            </div>
          </div>
        </div>

        {/* Right column: circuit visualization */}
        <div className="relative flex items-center justify-center">
          <HeroCircuitVisual />
        </div>
      </div>
    </section>
  )
}

function HeroCircuitVisual() {
  return (
    <div className="relative w-full max-w-[520px]">
      {/* Card wrapper */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-xl shadow-black/5 overflow-hidden">
        {/* Header bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="size-3 rounded-full bg-[#FCA5A5]" />
          <div className="size-3 rounded-full bg-[#FCD34D]" />
          <div className="size-3 rounded-full bg-[#6EE7B7]" />
          <span className="ml-2 text-xs text-[#64748B] font-medium">Lab 01 — LED Sxemasi</span>
        </div>

        {/* Circuit canvas */}
        <div className="relative bg-white p-8">
          <AnimatedCircuit />
        </div>

        {/* AI feedback panel */}
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 size-6 rounded-lg bg-[#EFF6FF] flex items-center justify-center flex-shrink-0">
              <span className="text-[10px]">✨</span>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0B1220] mb-1">AI Fizika Yordamchisi</div>
              <div className="text-xs text-[#64748B]">
                Sxema to&apos;liq. Tok:{" "}
                <span className="font-semibold text-[#2563EB]">21.2 mA</span>.
                LED yoniq. ✓
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating glow */}
      <div
        className="absolute -inset-4 -z-10 rounded-3xl pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(37,99,235,0.08) 0%, transparent 70%)",
        }}
      />
    </div>
  )
}

function AnimatedCircuit() {
  return (
    <svg
      viewBox="0 0 440 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full"
      aria-label="LED sxemasi namunasi"
    >
      {/* Grid dots */}
      {Array.from({ length: 8 }).map((_, row) =>
        Array.from({ length: 15 }).map((_, col) => (
          <circle
            key={`${row}-${col}`}
            cx={20 + col * 29}
            cy={20 + row * 24}
            r={1}
            fill="#E2E8F0"
          />
        )),
      )}

      {/* Circuit wires */}
      {/* Top wire: battery+ to switch */}
      <path
        d="M 80 80 L 160 80"
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="round"
        className="animate-dash"
        strokeDasharray="4 0"
      />
      {/* Switch to resistor */}
      <path
        d="M 208 80 L 265 80"
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Resistor to LED */}
      <path
        d="M 305 80 L 350 80"
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* LED to bottom right corner */}
      <path
        d="M 388 80 L 420 80 L 420 150 L 30 150 L 30 80 L 40 80"
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Battery */}
      <g transform="translate(40, 68)">
        {/* body */}
        <rect x="0" y="0" width="40" height="24" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        {/* long line (positive) */}
        <line x1="13" y1="6" x2="13" y2="18" stroke="#0B1220" strokeWidth="2.5" strokeLinecap="round" />
        {/* short line (negative) */}
        <line x1="27" y1="9" x2="27" y2="15" stroke="#0B1220" strokeWidth="2" strokeLinecap="round" />
        {/* labels */}
        <text x="8" y="-6" fill="#2563EB" fontSize="8" fontFamily="monospace" fontWeight="600">+</text>
        <text x="25" y="-6" fill="#64748B" fontSize="8" fontFamily="monospace">−</text>
      </g>
      <text x="42" y="115" fill="#64748B" fontSize="8" textAnchor="middle">9V</text>

      {/* Switch */}
      <g transform="translate(160, 68)">
        <rect x="0" y="0" width="48" height="24" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        {/* wire in */}
        <line x1="0" y1="12" x2="12" y2="12" stroke="#0B1220" strokeWidth="1.5" strokeLinecap="round" />
        {/* contact dot */}
        <circle cx="14" cy="12" r="2" fill="#0B1220" />
        {/* closed switch line */}
        <line x1="14" y1="12" x2="34" y2="12" stroke="#0B1220" strokeWidth="1.5" strokeLinecap="round" />
        {/* contact dot */}
        <circle cx="34" cy="12" r="2" fill="#0B1220" />
        {/* wire out */}
        <line x1="34" y1="12" x2="48" y2="12" stroke="#0B1220" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <text x="184" y="115" fill="#64748B" fontSize="8" textAnchor="middle">SW</text>

      {/* Resistor */}
      <g transform="translate(265, 68)">
        <rect x="0" y="0" width="40" height="24" rx="3" fill="#FEF9C3" stroke="#FDE047" strokeWidth="1.5" />
        {/* zigzag */}
        <polyline
          points="5,12 9,6 13,18 17,6 21,18 25,6 29,18 35,12"
          fill="none"
          stroke="#92400E"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
      <text x="285" y="115" fill="#64748B" fontSize="8" textAnchor="middle">330Ω</text>

      {/* LED */}
      <g transform="translate(350, 68)">
        <rect x="0" y="0" width="38" height="24" rx="3" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1.5" />
        {/* anode line */}
        <line x1="0" y1="12" x2="8" y2="12" stroke="#0B1220" strokeWidth="1.5" />
        {/* triangle */}
        <polygon points="8,5 8,19 22,12" fill="#FB923C" opacity="0.8" />
        {/* cathode bar */}
        <line x1="22" y1="5" x2="22" y2="19" stroke="#0B1220" strokeWidth="1.5" />
        {/* cathode line */}
        <line x1="22" y1="12" x2="30" y2="12" stroke="#0B1220" strokeWidth="1.5" />
        {/* LED glow rays */}
        <line x1="25" y1="4" x2="28" y2="1" stroke="#FB923C" strokeWidth="1" strokeLinecap="round" />
        <line x1="28" y1="7" x2="32" y2="5" stroke="#FB923C" strokeWidth="1" strokeLinecap="round" />
        <line x1="29" y1="10" x2="34" y2="10" stroke="#FB923C" strokeWidth="1" strokeLinecap="round" />
      </g>
      <text x="369" y="115" fill="#64748B" fontSize="8" textAnchor="middle">LED</text>

      {/* Current flow animation dots */}
      <circle r="3" fill="#2563EB" opacity="0.8">
        <animateMotion
          dur="2s"
          repeatCount="indefinite"
          path="M 80 80 L 160 80 L 208 80 L 265 80 L 305 80 L 350 80 L 388 80 L 420 80 L 420 150 L 30 150 L 30 80 L 80 80"
        />
      </circle>
      <circle r="3" fill="#2563EB" opacity="0.5">
        <animateMotion
          dur="2s"
          begin="0.67s"
          repeatCount="indefinite"
          path="M 80 80 L 160 80 L 208 80 L 265 80 L 305 80 L 350 80 L 388 80 L 420 80 L 420 150 L 30 150 L 30 80 L 80 80"
        />
      </circle>
      <circle r="3" fill="#2563EB" opacity="0.3">
        <animateMotion
          dur="2s"
          begin="1.33s"
          repeatCount="indefinite"
          path="M 80 80 L 160 80 L 208 80 L 265 80 L 305 80 L 350 80 L 388 80 L 420 80 L 420 150 L 30 150 L 30 80 L 80 80"
        />
      </circle>
    </svg>
  )
}
