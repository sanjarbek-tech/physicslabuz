import type { Metadata } from "next"
import Link from "next/link"
import { Logo } from "@/components/brand/Logo"
import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata: Metadata = {
  title: "Hisob Yaratish",
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#F8FAFC]">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Logo href="/" />
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-sm shadow-black/5 p-6">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[#0B1220]">Hisob yaratish</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Bugun fizika tajribalarini boshlang.
            </p>
          </div>
          <RegisterForm />
        </div>

        {/* Back to home */}
        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-xs text-[#64748B] hover:text-[#0B1220] transition-colors"
          >
            ← PhysicsLab.uz bosh sahifasiga qaytish
          </Link>
        </div>
      </div>
    </div>
  )
}
