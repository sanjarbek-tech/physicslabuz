import { Logo } from "@/components/brand/Logo"

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] py-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Logo size="sm" />
          <span className="text-xs text-[#64748B]">
            AI Texnologiyasiga Asoslangan Virtual Fizika Laboratoriyasi
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#64748B]">
          <span>© 2026 PhysicsLab.uz</span>
          <span>Ta&apos;lim uchun yaratilgan.</span>
        </div>
      </div>
    </footer>
  )
}
