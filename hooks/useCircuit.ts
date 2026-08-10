"use client"

import { useState, useCallback } from "react"
import type { CircuitData } from "@/types/circuit"

interface SavedCircuitSummary {
  _id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

export function useCircuits() {
  const [circuits, setCircuits] = useState<SavedCircuitSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCircuits = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/circuits")
      if (!res.ok) {
        setError("Failed to load saved circuits.")
        return
      }
      const json = await res.json()
      setCircuits(json.circuits)
    } catch {
      setError("Network error.")
    } finally {
      setLoading(false)
    }
  }, [])

  const loadCircuit = useCallback(
    async (id: string): Promise<CircuitData | null> => {
      try {
        const res = await fetch(`/api/circuits/${id}`)
        if (!res.ok) return null
        const json = await res.json()
        return json.circuit.data
      } catch {
        return null
      }
    },
    [],
  )

  const deleteCircuit = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/circuits/${id}`, { method: "DELETE" })
        if (res.ok) {
          setCircuits((prev) => prev.filter((c) => c._id !== id))
          return true
        }
        return false
      } catch {
        return false
      }
    },
    [],
  )

  return {
    circuits,
    loading,
    error,
    fetchCircuits,
    loadCircuit,
    deleteCircuit,
  }
}
