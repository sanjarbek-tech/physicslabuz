export type ComponentType =
  | "battery"
  | "led"
  | "resistor"
  | "capacitor"
  | "switch"
  | "diode"
  | "motor"
  | "lamp"
  | "arduino"

// Extended PortId: regular components use port1/port2;
// Arduino uses pin identifiers like D13, A0, GND, 5V, 3V3, VIN
export type PortId = string

export interface Position {
  x: number
  y: number
}

export interface ComponentProperties {
  voltage?: number
  resistance?: number
  capacitance?: number
  color?: string
  open?: boolean
  [key: string]: number | string | boolean | undefined
}

export interface CircuitComponent {
  id: string
  type: ComponentType
  position: Position
  rotation: number
  properties: ComponentProperties
}

export interface Port {
  componentId: string
  portId: PortId
}

export interface Connection {
  id: string
  from: Port
  to: Port
}

export interface ArduinoCircuitData {
  board: "uno"
  code: string
}

// v1: original format (no arduino)
// v2: adds optional arduino field
export type CircuitData =
  | { version: 1; components: CircuitComponent[]; connections: Connection[] }
  | { version: 2; components: CircuitComponent[]; connections: Connection[]; arduino?: ArduinoCircuitData }

// Helper to get arduino data from any version
export function getArduinoData(circuit: CircuitData): ArduinoCircuitData | undefined {
  return circuit.version === 2 ? circuit.arduino : undefined
}

// Upgrade a v1 circuit to v2 (adding arduino support)
export function upgradeCircuit(circuit: CircuitData): Extract<CircuitData, { version: 2 }> {
  if (circuit.version === 2) return circuit
  return { version: 2, components: circuit.components, connections: circuit.connections }
}

export interface SavedCircuit {
  _id: string
  userId: string
  name: string
  description?: string
  data: CircuitData
  createdAt: Date
  updatedAt: Date
}

export interface ComponentConfig {
  type: ComponentType
  label: string
  defaultProperties: ComponentProperties
  symbolName: string
  portOffset: number
}

export const COMPONENT_CONFIGS: Record<ComponentType, ComponentConfig> = {
  battery: {
    type: "battery",
    label: "Batareya",
    defaultProperties: { voltage: 9 },
    symbolName: "battery_right",
    portOffset: 40,
  },
  resistor: {
    type: "resistor",
    label: "Rezistor",
    defaultProperties: { resistance: 330 },
    symbolName: "resistor_right",
    portOffset: 38,
  },
  led: {
    type: "led",
    label: "LED",
    defaultProperties: { color: "red" },
    symbolName: "led_right",
    portOffset: 38,
  },
  capacitor: {
    type: "capacitor",
    label: "Kondensator",
    defaultProperties: { capacitance: 100 },
    symbolName: "capacitor_right",
    portOffset: 38,
  },
  switch: {
    type: "switch",
    label: "Kalit",
    defaultProperties: { open: true },
    symbolName: "spst_switch_right",
    portOffset: 40,
  },
  diode: {
    type: "diode",
    label: "Diod",
    defaultProperties: {},
    symbolName: "diode_right",
    portOffset: 38,
  },
  motor: {
    type: "motor",
    label: "Motor",
    defaultProperties: { resistance: 20 },
    symbolName: "motor",
    portOffset: 28,
  },
  lamp: {
    type: "lamp",
    label: "Lampa",
    defaultProperties: { resistance: 50 },
    symbolName: "lamp",
    portOffset: 28,
  },
  arduino: {
    type: "arduino",
    label: "Arduino UNO",
    defaultProperties: {},
    symbolName: "arduino_uno",
    portOffset: 110, // rightmost pin offset
  },
}
