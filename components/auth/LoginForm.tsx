"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { LoginSchema, type LoginInput } from "@/lib/validation/schemas"

export function LoginForm() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
  })

  async function onSubmit(data: LoginInput) {
    setLoading(true)
    setServerError(null)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()

      if (!res.ok) {
        setServerError(json.error || "Kirish amalga oshmadi.")
        return
      }

      router.push("/lab")
      router.refresh()
    } catch {
      setServerError("Tarmoq xatosi. Qayta urinib ko'ring.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <Field label="Elektron pochta" error={errors.email?.message}>
        <input
          {...register("email")}
          type="email"
          placeholder="ada@example.com"
          autoComplete="email"
          className={inputClass(!!errors.email)}
        />
      </Field>

      <Field label="Parol" error={errors.password?.message}>
        <input
          {...register("password")}
          type="password"
          placeholder="Parolingiz"
          autoComplete="current-password"
          className={inputClass(!!errors.password)}
        />
      </Field>

      {serverError && (
        <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3 text-sm text-[#EF4444]">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="h-11 w-full rounded-xl bg-[#2563EB] text-sm font-semibold text-white transition-all hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Kirilmoqda…" : "Kirish"}
      </button>

      <p className="text-center text-sm text-[#64748B]">
        Hisobingiz yo&apos;qmi?{" "}
        <Link
          href="/register"
          className="font-medium text-[#2563EB] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] rounded-sm"
        >
          Bepul ro&apos;yxatdan o&apos;ting
        </Link>
      </p>
    </form>
  )
}

function inputClass(hasError: boolean) {
  return [
    "w-full h-10 rounded-xl border bg-white px-3 text-sm text-[#0B1220] placeholder:text-[#94A3B8] outline-none transition-all",
    "focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20",
    hasError
      ? "border-[#EF4444] ring-1 ring-[#EF4444]/20"
      : "border-[#E2E8F0] hover:border-[#CBD5E1]",
  ].join(" ")
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-[#0B1220]">{label}</label>
      {children}
      {error && <p className="text-xs text-[#EF4444]">{error}</p>}
    </div>
  )
}
