"use client"

import { useState, useCallback, useMemo, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { CircuitCanvas } from "@/components/circuit/CircuitCanvas"
import { ComponentToolbar } from "@/components/lab/ComponentToolbar"
import { LabHeader } from "@/components/lab/LabHeader"
import { AIPanel } from "@/components/ai/AIPanel"
import { analyzeCircuit } from "@/lib/circuit/engine"
import type { CircuitData, ComponentType, CircuitComponent } from "@/types/circuit"
import { upgradeCircuit } from "@/types/circuit"
import type { User } from "@/types/auth"
import { EXPERIMENTS, type Experiment } from "@/lib/circuit/experiments"
import { ExperimentPanel } from "@/components/lab/ExperimentPanel"
import { SaveCircuitModal } from "@/components/lab/SaveCircuitModal"
import { ArduinoCodeEditor } from "@/components/arduino/ArduinoCodeEditor"
import { SerialMonitor } from "@/components/arduino/SerialMonitor"
import type { ArduinoSimState } from "@/lib/arduino/types"
import { EMPTY_ARDUINO_STATE, DEFAULT_BLINK_CODE } from "@/lib/arduino/types"
import type { VirtualArduinoRuntime } from "@/lib/arduino/runtime"

interface Props {
  user: User | null
  initialCircuit?: CircuitData
}

const EMPTY_CIRCUIT: Extract<CircuitData, { version: 2 }> = {
  version: 2,
  components: [],
  connections: [],
}

export function LabShell({ user, initialCircuit }: Props) {
  const searchParams = useSearchParams()
  const experimentId = searchParams.get("experiment") ?? ""
  const experiment: Experiment | null =
    EXPERIMENTS.find((e) => e.id === experimentId) ?? null

  const [circuit, setCircuit] = useState<CircuitData>(
    initialCircuit ? upgradeCircuit(initialCircuit) : EMPTY_CIRCUIT,
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [dismissedExperiment, setDismissedExperiment] = useState<string | null>(null)
  const experimentPanelOpen = !!experiment && dismissedExperiment !== experimentId
  const [saveModalOpen, setSaveModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Arduino state — initialize code from saved circuit if available
  const [arduinoCode, setArduinoCode] = useState<string>(
    initialCircuit?.version === 2 && initialCircuit.arduino?.code
      ? initialCircuit.arduino.code
      : DEFAULT_BLINK_CODE
  )
  const [arduinoState, setArduinoState] = useState<ArduinoSimState>(EMPTY_ARDUINO_STATE)
  const runtimeRef = useRef<VirtualArduinoRuntime | null>(null)

  // Check if any Arduino is on the canvas
  const hasArduino = useMemo(
    () => circuit.components.some((c) => c.type === "arduino"),
    [circuit.components],
  )

  // Recalculate physics every time circuit or Arduino pin states change
  const physics = useMemo(
    () => analyzeCircuit(circuit, arduinoState.running || Object.keys(arduinoState.pinStates).length > 0 ? arduinoState : undefined),
    [circuit, arduinoState],
  )

  // (Arduino code is initialized from circuit data at state creation time)

  // Lazily import runtime to avoid SSR issues
  async function getRuntime(): Promise<VirtualArduinoRuntime> {
    if (!runtimeRef.current) {
      const { VirtualArduinoRuntime } = await import("@/lib/arduino/runtime")
      runtimeRef.current = new VirtualArduinoRuntime({
        onPinChange: (pin, value, isPwm) => {
          setArduinoState((prev) => ({
            ...prev,
            pinStates: {
              ...prev.pinStates,
              [pin]: { mode: prev.pinStates[pin]?.mode ?? 1, value, isPwm },
            },
          }))
        },
        onPinModeChange: (pin, mode) => {
          setArduinoState((prev) => ({
            ...prev,
            pinStates: {
              ...prev.pinStates,
              [pin]: { ...(prev.pinStates[pin] ?? { value: 0, isPwm: false }), mode },
            },
          }))
        },
        getDigitalInput: (pin) => {
          // Check if the pin is grounded via the circuit (switch connected to GND)
          return physics.arduinoInputs?.[pin] ?? 0
        },
        getAnalogInput: () => 512,
        onSerial: (text, newline) => {
          setArduinoState((prev) => {
            const lines = [...prev.serialOutput]
            if (newline) {
              lines.push(text)
            } else {
              if (lines.length === 0) lines.push(text)
              else lines[lines.length - 1] += text
            }
            return { ...prev, serialOutput: lines }
          })
        },
        onError: (msg) => {
          setArduinoState((prev) => ({
            ...prev,
            error: msg,
            running: false,
            serialOutput: [...prev.serialOutput, `[XATO] ${msg}`],
          }))
        },
      })
    }
    return runtimeRef.current
  }

  async function handleArduinoRun() {
    const runtime = await getRuntime()
    setArduinoState((prev) => ({ ...prev, running: true, error: null, pinStates: {}, serialOutput: [] }))
    runtime.start(arduinoCode).finally(() => {
      setArduinoState((prev) => ({ ...prev, running: false }))
    })
  }

  function handleArduinoStop() {
    runtimeRef.current?.stop()
    setArduinoState((prev) => ({ ...prev, running: false }))
  }

  function handleArduinoReset() {
    runtimeRef.current?.reset()
    setArduinoState(EMPTY_ARDUINO_STATE)
  }

  function clearSerial() {
    setArduinoState((prev) => ({ ...prev, serialOutput: [] }))
  }

  function addComponent(type: ComponentType) {
    const id = `${type}-${Date.now()}`
    const offset = circuit.components.length * 30
    const newComp: CircuitComponent = {
      id,
      type,
      position: {
        x: type === "arduino" ? 500 : 400 + (offset % 300),
        y: type === "arduino" ? 300 : 300 + Math.floor(offset / 300) * 120,
      },
      rotation: 0,
      properties: getDefaultProperties(type),
    }
    setCircuit((prev) => upgradeCircuit({
      ...prev,
      components: [...prev.components, newComp],
    }))
    setSelectedId(id)
  }

  function handleReset() {
    if (circuit.components.length === 0) return
    if (window.confirm("Sxemani qayta tiklash? Barcha komponentlar va ulanishlar o'chiriladi.")) {
      handleArduinoStop()
      setCircuit(EMPTY_CIRCUIT)
      setSelectedId(null)
      setArduinoState(EMPTY_ARDUINO_STATE)
    }
  }

  async function handleSave(name: string, description: string) {
    if (!user) {
      setSaveError("Sxemalarni saqlash uchun tizimga kiring.")
      return
    }
    setSaving(true)
    setSaveError(null)
    try {
      // Embed the current Arduino code into the circuit data before saving
      const saveData: CircuitData = upgradeCircuit({
        ...circuit,
        ...(hasArduino ? { arduino: { board: "uno", code: arduinoCode } } : {}),
      })
      const res = await fetch("/api/circuits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, data: saveData }),
      })
      const json = await res.json()
      if (!res.ok) {
        setSaveError(json.error || "Saqlash amalga oshmadi.")
        return
      }
      setSaveSuccess(true)
      setSaveModalOpen(false)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch {
      setSaveError("Tarmoq xatosi. Qayta urinib ko'ring.")
    } finally {
      setSaving(false)
    }
  }

  const handleCircuitUpdate = useCallback((updated: CircuitData) => {
    setCircuit(upgradeCircuit(updated))
  }, [])

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">
      {/* Header */}
      <LabHeader
        experiment={experiment}
        onSave={() => setSaveModalOpen(true)}
        onReset={handleReset}
        onAnalyze={() => setAiOpen(true)}
        saving={saving}
        user={user}
      />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT: Experiment instructions OR AI panel */}
        {experimentPanelOpen && experiment ? (
          <div className="w-72 shrink-0 border-r border-[#E2E8F0] overflow-y-auto">
            <ExperimentPanel
              experiment={experiment}
              physics={physics}
              circuit={circuit}
              onClose={() => setDismissedExperiment(experimentId)}
            />
          </div>
        ) : aiOpen ? (
          <div className="w-80 shrink-0 border-r border-[#E2E8F0] flex flex-col overflow-hidden">
            <AIPanel
              circuit={circuit}
              physics={physics}
              experimentId={experimentId || "free"}
              experimentTitle={experiment?.title ?? "Erkin Laboratoriya"}
              arduinoCode={hasArduino ? arduinoCode : undefined}
              arduinoState={hasArduino ? arduinoState : undefined}
              onClose={() => setAiOpen(false)}
            />
          </div>
        ) : null}

        {/* Circuit canvas */}
        <div className="flex-1 relative overflow-hidden">
          <CircuitCanvas
            circuit={circuit}
            physics={physics}
            onUpdate={handleCircuitUpdate}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />

          {/* Experiment toggle button */}
          {experiment && !experimentPanelOpen && (
            <button
              onClick={() => setDismissedExperiment(null)}
              className="absolute top-4 left-4 h-8 inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#E2E8F0] px-3 text-xs font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0B1220] transition-colors shadow-sm"
            >
              <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
                <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              Lab ko&apos;rsatmalari
            </button>
          )}
        </div>

        {/* RIGHT: Arduino code editor + serial monitor */}
        {hasArduino && (
          <div className="w-80 shrink-0 border-l border-[#E2E8F0] flex flex-col overflow-hidden">
            <div className="flex flex-col flex-1 overflow-hidden min-h-0">
              <div className="flex-1 min-h-0 overflow-hidden">
                <ArduinoCodeEditor
                  code={arduinoCode}
                  onCodeChange={setArduinoCode}
                  running={arduinoState.running}
                  onRun={handleArduinoRun}
                  onStop={handleArduinoStop}
                  onReset={handleArduinoReset}
                  error={arduinoState.error}
                />
              </div>
              <SerialMonitor
                output={arduinoState.serialOutput}
                onClear={clearSerial}
              />
            </div>
          </div>
        )}
      </div>

      {/* Component toolbar */}
      <ComponentToolbar onAdd={addComponent} selectedType={null} />

      {/* Save modal */}
      {saveModalOpen && (
        <SaveCircuitModal
          onSave={handleSave}
          onCancel={() => {
            setSaveModalOpen(false)
            setSaveError(null)
          }}
          saving={saving}
          error={saveError}
          defaultName={experiment ? `${experiment.title} — Mening sxemam` : "Mening sxemam"}
        />
      )}

      {/* Save success toast */}
      {saveSuccess && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 rounded-full bg-[#0F172A] text-white text-xs font-medium px-4 py-2 shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2">
          ✓ Sxema saqlandi
        </div>
      )}
    </div>
  )
}

function getDefaultProperties(type: ComponentType): Record<string, number | string | boolean | undefined> {
  switch (type) {
    case "battery": return { voltage: 9 }
    case "resistor": return { resistance: 330 }
    case "led": return { color: "red" }
    case "capacitor": return { capacitance: 100 }
    case "switch": return { open: true }
    case "diode": return {}
    case "motor": return { resistance: 20 }
    case "lamp": return { resistance: 50 }
    case "arduino": return {}
    default: return {}
  }
}
