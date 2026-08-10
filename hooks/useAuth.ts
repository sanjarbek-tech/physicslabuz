"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import type { User } from "@/types/auth"

interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
}

export function useAuth(): AuthState & {
  refetch: () => void
  logout: () => Promise<void>
} {
  const router = useRouter()
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  })

  const fetchUser = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/auth/me", { signal })
      if (signal?.aborted) return
      if (res.status === 401) {
        setState({ user: null, loading: false, error: null })
        return
      }
      const json = await res.json() as { user?: User; error?: string }
      if (signal?.aborted) return
      if (res.ok && json.user) {
        setState({ user: json.user, loading: false, error: null })
      } else {
        setState({ user: null, loading: false, error: json.error ?? "Foydalanuvchi ma'lumotlarini yuklab bo'lmadi." })
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return
      setState({ user: null, loading: false, error: "Tarmoq xatosi." })
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    // Async data fetching with setState after await — ESLint false positive for this standard pattern
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUser(controller.signal).catch(() => {/* handled internally */})
    return () => controller.abort()
  }, [fetchUser])

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    setState({ user: null, loading: false, error: null })
    router.push("/")
    router.refresh()
  }

  return { ...state, refetch: () => { void fetchUser() }, logout }
}
