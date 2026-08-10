import type { CircuitData } from "./circuit"
import type { PhysicsResult } from "@/lib/circuit/engine"

export interface AIAnalysisRequest {
  experiment: string
  experimentTitle: string
  circuit: CircuitData
  physics: PhysicsResult
  validation?: {
    valid: boolean
    errors: string[]
    warnings: string[]
  }
}

export interface ComponentStatus {
  name: string
  status: "ok" | "warning" | "error"
  message: string
}

export interface AIAnalysisResult {
  correct: boolean
  score: number
  summary: string
  mistakes: string[]
  recommendations: string[]
  nextStep: string
  componentStatus: ComponentStatus[]
}
