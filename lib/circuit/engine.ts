import type { CircuitData, CircuitComponent, ComponentType } from "@/types/circuit"
import type { ArduinoSimState } from "@/lib/arduino/types"
import { ARDUINO_ALL_PORTS } from "@/lib/arduino/types"

export interface ComponentState {
  active: boolean
  currentA: number
  voltageV: number
  metadata: Record<string, boolean | number | string>
}

export interface PhysicsResult {
  valid: boolean
  circuitComplete: boolean
  batteryVoltage: number
  totalResistanceOhm: number
  currentA: number
  componentStates: Record<string, ComponentState>
  errors: string[]
  warnings: string[]
  arduinoInputs?: Record<number, number> // pin number → 0 or 1 (for digitalRead)
}

// Resistance values for non-resistor components (simplified model)
const COMPONENT_RESISTANCE: Partial<Record<ComponentType, number>> = {
  led: 0,        // modeled via forward voltage drop
  diode: 0,      // modeled via forward voltage drop
  motor: 20,     // 20 Ω simplified
  lamp: 50,      // 50 Ω simplified
  capacitor: Infinity, // open circuit in DC steady state
  arduino: 0,    // Arduino is a source, not a load
}

const LED_FORWARD_VOLTAGE = 2.0     // V
const DIODE_FORWARD_VOLTAGE = 0.7   // V
const LED_MIN_CURRENT_A = 0.005     // 5 mA to illuminate

type PortKey = string // "${componentId}:${portId}"

function portKey(componentId: string, portId: string): PortKey {
  return `${componentId}:${portId}`
}

function getPortIds(comp: CircuitComponent): string[] {
  if (comp.type === "arduino") return ARDUINO_ALL_PORTS
  return ["port1", "port2"]
}

/**
 * Build nets (electrically connected groups of ports) using Union-Find.
 */
function buildNets(circuit: CircuitData): Map<PortKey, string> {
  const parent = new Map<PortKey, PortKey>()

  // Initialize: each port is its own root
  for (const comp of circuit.components) {
    for (const pid of getPortIds(comp)) {
      const k = portKey(comp.id, pid)
      parent.set(k, k)
    }
  }

  function find(k: PortKey): PortKey {
    if (parent.get(k) !== k) {
      parent.set(k, find(parent.get(k)!))
    }
    return parent.get(k)!
  }

  function union(a: PortKey, b: PortKey) {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent.set(rb, ra)
  }

  // Union connected ports
  for (const conn of circuit.connections) {
    const fromKey = portKey(conn.from.componentId, conn.from.portId)
    const toKey = portKey(conn.to.componentId, conn.to.portId)
    union(fromKey, toKey)
  }

  // Compress paths
  for (const k of parent.keys()) {
    find(k)
  }

  return parent
}

/**
 * Traverse from battery port1 to battery port2 through the component graph.
 * Returns the ordered list of components in the path, or null if no path.
 *
 * This implements DFS on the component graph where edges are wires (shared nets).
 */
function findCircuitPath(
  circuit: CircuitData,
  netMap: Map<PortKey, string>,
): CircuitComponent[] | null {
  const battery = circuit.components.find((c) => c.type === "battery")
  if (!battery) return null

  const batteryPort1Net = netMap.get(portKey(battery.id, "port1"))! // battery positive
  const batteryPort2Net = netMap.get(portKey(battery.id, "port2"))! // battery negative

  if (!batteryPort1Net || !batteryPort2Net) return null
  if (batteryPort1Net === batteryPort2Net) {
    // Short circuit: battery terminals directly connected
    return []
  }

  // Build net → components map: which components have a port on each net
  const netToComponents = new Map<string, { comp: CircuitComponent; portId: string }[]>()

  for (const comp of circuit.components) {
    for (const pid of getPortIds(comp)) {
      const net = netMap.get(portKey(comp.id, pid))!
      if (net === undefined) continue
      if (!netToComponents.has(net)) netToComponents.set(net, [])
      netToComponents.get(net)!.push({ comp, portId: pid })
    }
  }

  // DFS: find path from batteryPort1Net to batteryPort2Net
  // State: (currentNet, visitedComponents, path)
  const visited = new Set<string>()
  visited.add(battery.id)

  function dfs(currentNet: string, path: CircuitComponent[]): CircuitComponent[] | null {
    if (currentNet === batteryPort2Net) {
      return path
    }

    const neighbors = netToComponents.get(currentNet) || []
    for (const { comp, portId } of neighbors) {
      if (visited.has(comp.id)) continue
      if (comp.type === "battery") continue // don't re-enter battery
      if (comp.type === "arduino") continue // Arduino is a source, not traversed here

      visited.add(comp.id)

      // Exit port of this component (for 2-port components)
      const exitPortId = portId === "port1" ? "port2" : "port1"
      const exitNet = netMap.get(portKey(comp.id, exitPortId))!

      const result = dfs(exitNet, [...path, comp])
      if (result !== null) return result

      visited.delete(comp.id)
    }

    return null
  }

  return dfs(batteryPort1Net, [])
}

export function analyzeCircuit(circuit: CircuitData, arduinoState?: ArduinoSimState): PhysicsResult {
  const errors: string[] = []
  const warnings: string[] = []
  const componentStates: Record<string, ComponentState> = {}

  // Initialize all component states to inactive
  for (const comp of circuit.components) {
    componentStates[comp.id] = {
      active: false,
      currentA: 0,
      voltageV: 0,
      metadata: {},
    }
  }

  if (circuit.components.length === 0) {
    return {
      valid: false,
      circuitComplete: false,
      batteryVoltage: 0,
      totalResistanceOhm: 0,
      currentA: 0,
      componentStates,
      errors: ["Sxemada komponentlar yo'q."],
      warnings: [],
    }
  }

  const battery = circuit.components.find((c) => c.type === "battery")
  if (!battery) {
    const hasArduino = circuit.components.some((c) => c.type === "arduino")
    if (!hasArduino) {
      errors.push("Batareya topilmadi. Sxemani quvvatlantirish uchun batareya qo'shing.")
    }
    const noSourceResult: PhysicsResult = {
      valid: hasArduino,
      circuitComplete: false,
      batteryVoltage: 0,
      totalResistanceOhm: Infinity,
      currentA: 0,
      componentStates,
      errors,
      warnings,
    }
    if (arduinoState) {
      applyArduinoOverlay(circuit, noSourceResult, arduinoState)
    }
    return noSourceResult
  }

  const batteryVoltage = battery.properties.voltage ?? 9
  componentStates[battery.id] = {
    active: true,
    currentA: 0,
    voltageV: batteryVoltage,
    metadata: {},
  }

  if (circuit.connections.length === 0) {
    errors.push("Ulanishlar yo'q. Sxema hosil qilish uchun komponentlarni ulang.")
    return {
      valid: false,
      circuitComplete: false,
      batteryVoltage,
      totalResistanceOhm: 0,
      currentA: 0,
      componentStates,
      errors,
      warnings,
    }
  }

  const netMap = buildNets(circuit)
  const path = findCircuitPath(circuit, netMap)

  if (path === null) {
    errors.push(
      "Sxema to'liq emas. Batareyaning musbat terminalidan manfiy terminaliga yo'l yo'q.",
    )
    return {
      valid: true,
      circuitComplete: false,
      batteryVoltage,
      totalResistanceOhm: Infinity,
      currentA: 0,
      componentStates,
      errors,
      warnings,
    }
  }

  if (path.length === 0) {
    errors.push("Qisqa tutashuv aniqlandi! Batareya terminallari bevosita ulangan.")
    return {
      valid: false,
      circuitComplete: true,
      batteryVoltage,
      totalResistanceOhm: 0,
      currentA: Infinity,
      componentStates,
      errors,
      warnings,
    }
  }

  // Check for open switch in path
  const openSwitch = path.find(
    (c) => c.type === "switch" && c.properties.open !== false,
  )
  if (openSwitch) {
    warnings.push(
      `"${openSwitch.id}" kalit ochiq. Sxemani yopish uchun kalitni yoping.`,
    )
    componentStates[openSwitch.id] = {
      active: false,
      currentA: 0,
      voltageV: batteryVoltage,
      metadata: { open: true },
    }
    return {
      valid: true,
      circuitComplete: false,
      batteryVoltage,
      totalResistanceOhm: Infinity,
      currentA: 0,
      componentStates,
      errors,
      warnings,
    }
  }

  // Check capacitor in DC path (blocks DC)
  const dcCapacitor = path.find((c) => c.type === "capacitor")
  if (dcCapacitor) {
    warnings.push(
      "Ketma-ket ulangan kondensator o'zgarmas tok holatida tokni bloklaydi.",
    )
  }

  // Calculate total resistance and voltage drops
  let totalResistance = 0
  let totalForwardVoltage = 0

  for (const comp of path) {
    switch (comp.type) {
      case "resistor":
        totalResistance += comp.properties.resistance ?? 330
        break
      case "led":
        totalForwardVoltage += LED_FORWARD_VOLTAGE
        break
      case "diode":
        totalForwardVoltage += DIODE_FORWARD_VOLTAGE
        break
      case "motor":
        totalResistance += COMPONENT_RESISTANCE.motor!
        break
      case "lamp":
        totalResistance += COMPONENT_RESISTANCE.lamp!
        break
      case "capacitor":
        totalResistance += 1e6 // very high resistance = blocks current
        break
      default:
        break
    }
  }

  // Effective voltage driving current (battery minus forward voltage drops)
  const effectiveVoltage = Math.max(0, batteryVoltage - totalForwardVoltage)

  // If total resistance is effectively zero (only junction components)
  // add a minimum safety resistance
  if (totalResistance < 0.001) {
    totalResistance = 0.001
    warnings.push("Juda past qarshilikli sxema. Amalda tok cheklovchi rezistor zarur.")
  }

  const currentA = effectiveVoltage / totalResistance

  // Update battery state
  componentStates[battery.id] = {
    active: true,
    currentA,
    voltageV: batteryVoltage,
    metadata: {},
  }

  // Update component states in path
  for (const comp of path) {
    let voltageAcross = 0
    let active = true
    const meta: Record<string, boolean | number | string> = {}

    switch (comp.type) {
      case "resistor":
        voltageAcross = currentA * (comp.properties.resistance ?? 330)
        break
      case "led":
        voltageAcross = LED_FORWARD_VOLTAGE
        active = currentA >= LED_MIN_CURRENT_A
        meta.illuminated = active
        meta.brightness = Math.min(1, currentA / 0.02) // normalize to ~20mA
        if (!active) {
          warnings.push(
            `LED toki (${(currentA * 1000).toFixed(1)} mA) yoritish uchun juda past.`,
          )
        }
        break
      case "diode":
        voltageAcross = DIODE_FORWARD_VOLTAGE
        meta.forwardBiased = true
        break
      case "motor":
        voltageAcross = currentA * COMPONENT_RESISTANCE.motor!
        meta.spinning = currentA > 0.01
        break
      case "lamp":
        voltageAcross = currentA * COMPONENT_RESISTANCE.lamp!
        meta.glowing = currentA > 0.005
        break
      case "capacitor":
        voltageAcross = batteryVoltage
        active = false
        meta.charging = false
        meta.charged = true
        break
      case "switch":
        voltageAcross = 0
        meta.open = false
        break
    }

    componentStates[comp.id] = {
      active,
      currentA,
      voltageV: voltageAcross,
      metadata: meta,
    }
  }

  const batteryResult: PhysicsResult = {
    valid: true,
    circuitComplete: true,
    batteryVoltage,
    totalResistanceOhm: totalResistance,
    currentA,
    componentStates,
    errors,
    warnings,
  }

  // Overlay Arduino simulation results on top of battery result
  if (arduinoState) {
    applyArduinoOverlay(circuit, batteryResult, arduinoState)
  }

  return batteryResult
}

/**
 * For each active Arduino OUTPUT pin, trace the circuit from that pin to GND
 * and update componentStates with the resulting current/voltage.
 * This runs AFTER battery analysis so it can override or supplement states.
 */
function applyArduinoOverlay(
  circuit: CircuitData,
  result: PhysicsResult,
  arduinoState: ArduinoSimState,
): void {
  const arduino = circuit.components.find((c) => c.type === "arduino")
  if (!arduino) return

  const netMap = buildNets(circuit)

  // Build net → components map (reuse same structure)
  const netToComps = new Map<string, { comp: CircuitComponent; portId: string }[]>()
  for (const comp of circuit.components) {
    for (const pid of getPortIds(comp)) {
      const net = netMap.get(portKey(comp.id, pid))
      if (net === undefined) continue
      if (!netToComps.has(net)) netToComps.set(net, [])
      netToComps.get(net)!.push({ comp, portId: pid })
    }
  }

  // Find Arduino GND net
  const gndNet = netMap.get(portKey(arduino.id, "GND"))
  if (!gndNet) return

  // Mark arduino as active
  result.componentStates[arduino.id] = {
    active: true,
    currentA: 0,
    voltageV: 5,
    metadata: { board: "uno" },
  }

  // Determine which digital input pins are HIGH via circuit connections
  const inputResults: Record<number, number> = {}

  // For each active OUTPUT pin, trace circuit and update component states
  for (const [pinNumStr, ps] of Object.entries(arduinoState.pinStates)) {
    const pinNum = parseInt(pinNumStr)
    const pinId = `D${pinNum}`
    const pinNet = netMap.get(portKey(arduino.id, pinId))
    if (!pinNet) continue

    if (ps.mode === 1 /* OUTPUT */) {
      // PWM uses peak voltage (5V) during ON phase; duty cycle only affects brightness.
      // Digital HIGH/LOW maps to 5V/0V.
      const dutyCycle = ps.isPwm ? ps.value / 255 : (ps.value ? 1 : 0)
      const vPin = dutyCycle > 0 ? 5 : 0

      if (vPin <= 0) continue // LOW output → no current

      // DFS from this pin's net to GND net
      const visited = new Set<string>([arduino.id])
      const path = arduinoDFS(pinNet, gndNet!, netToComps, netMap, visited, arduino.id)

      if (!path || path.length === 0) continue

      // Check for open switch in path
      const openSw = path.find((c) => c.type === "switch" && c.properties.open !== false)
      if (openSw) continue

      // Calculate resistance and current along path
      let totalR = 0
      let totalFV = 0
      for (const comp of path) {
        switch (comp.type) {
          case "resistor": totalR += comp.properties.resistance ?? 330; break
          case "led": totalFV += LED_FORWARD_VOLTAGE; break
          case "diode": totalFV += DIODE_FORWARD_VOLTAGE; break
          case "motor": totalR += COMPONENT_RESISTANCE.motor!; break
          case "lamp": totalR += COMPONENT_RESISTANCE.lamp!; break
          case "capacitor": totalR += 1e6; break
        }
      }

      const effV = Math.max(0, vPin - totalFV)
      if (totalR < 0.001) totalR = 0.001
      const I = effV / totalR

      // Update component states along path
      for (const comp of path) {
        let v = 0, active = true
        const meta: Record<string, boolean | number | string> = {}
        switch (comp.type) {
          case "resistor": v = I * (comp.properties.resistance ?? 330); break
          case "led":
            v = LED_FORWARD_VOLTAGE
            active = I >= LED_MIN_CURRENT_A
            meta.illuminated = active
            // Brightness scales with both peak current and duty cycle
            meta.brightness = Math.min(1, dutyCycle * (I / 0.02))
            break
          case "diode": v = DIODE_FORWARD_VOLTAGE; meta.forwardBiased = true; break
          case "motor": v = I * COMPONENT_RESISTANCE.motor!; meta.spinning = I > 0.01; break
          case "lamp": v = I * COMPONENT_RESISTANCE.lamp!; meta.glowing = I > 0.005; break
          case "switch": v = 0; meta.open = false; break
        }
        // Only update if this gives a stronger (more active) result
        const prev = result.componentStates[comp.id]
        if (!prev || (!prev.active && active) || (active && I > prev.currentA)) {
          result.componentStates[comp.id] = { active, currentA: I, voltageV: v, metadata: meta }
        }
      }

      // Update overall circuit state if no battery
      if (!circuit.components.some((c) => c.type === "battery")) {
        result.circuitComplete = true
        result.batteryVoltage = Math.max(result.batteryVoltage, vPin)
        result.currentA = Math.max(result.currentA, I)
        result.totalResistanceOhm = Math.min(result.totalResistanceOhm, totalR)
        result.valid = true
      }
    } else if (ps.mode === 0 /* INPUT */ || ps.mode === 2 /* INPUT_PULLUP */) {
      // Determine pin voltage from circuit
      const pinConnected = (netToComps.get(pinNet) ?? []).some(
        ({ comp, portId }) => comp.id !== arduino.id || portId !== pinId,
      )
      if (pinConnected) {
        // Check if pin net is connected to a 5V source or GND
        const isGrounded = netMap.get(portKey(arduino.id, "GND")) === pinNet
        inputResults[pinNum] = isGrounded ? 0 : 1
      } else {
        // Floating input — INPUT_PULLUP defaults HIGH, INPUT defaults LOW
        inputResults[pinNum] = ps.mode === 2 ? 1 : 0
      }
    }
  }

  // For analog input pins — return digital equivalent (0 or 1) for now
  for (let a = 0; a < 6; a++) {
    // A0 maps to pin 14, etc. — handled by runtime's getAnalogInput callback
  }

  result.arduinoInputs = inputResults
}

/**
 * DFS from a given net to GND net, through non-Arduino components only.
 * Returns ordered path of components, or null if no path found.
 */
function arduinoDFS(
  startNet: string,
  gndNet: string,
  netToComps: Map<string, { comp: CircuitComponent; portId: string }[]>,
  netMap: Map<string, string>,
  visited: Set<string>,
  arduinoId: string,
): CircuitComponent[] | null {
  if (startNet === gndNet) return []

  const entries = netToComps.get(startNet) ?? []
  for (const { comp, portId } of entries) {
    if (visited.has(comp.id)) continue
    if (comp.type === "arduino") continue
    if (comp.type === "battery") continue

    visited.add(comp.id)
    // Exit port for 2-port components
    const exitPort = portId === "port1" ? "port2" : "port1"
    const exitNet = netMap.get(portKey(comp.id, exitPort))

    if (exitNet !== undefined) {
      const sub = arduinoDFS(exitNet, gndNet, netToComps, netMap, visited, arduinoId)
      if (sub !== null) return [comp, ...sub]
    }

    visited.delete(comp.id)
  }
  return null
}

export function formatCurrent(currentA: number): string {
  if (currentA === 0) return "0 A"
  if (currentA < 0.001) return `${(currentA * 1e6).toFixed(1)} µA`
  if (currentA < 1) return `${(currentA * 1000).toFixed(1)} mA`
  return `${currentA.toFixed(3)} A`
}

export function formatResistance(ohm: number): string {
  if (!isFinite(ohm)) return "∞ Ω"
  if (ohm >= 1e6) return `${(ohm / 1e6).toFixed(2)} MΩ`
  if (ohm >= 1e3) return `${(ohm / 1e3).toFixed(2)} kΩ`
  return `${ohm.toFixed(1)} Ω`
}
