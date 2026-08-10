export const PIN_INPUT = 0
export const PIN_OUTPUT = 1
export const PIN_INPUT_PULLUP = 2

export const DIGITAL_HIGH = 1
export const DIGITAL_LOW = 0

export const PWM_PINS = new Set([3, 5, 6, 9, 10, 11])
export const ARDUINO_DIGITAL_PINS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
export const ARDUINO_ANALOG_PINS = [0, 1, 2, 3, 4, 5]

// Maps Arduino analog pin A0-A5 to internal number (used in connections)
export const ANALOG_PIN_OFFSET = 14 // A0 = pin 14, A5 = pin 19

export interface ArduinoPinState {
  mode: number       // 0=INPUT, 1=OUTPUT, 2=INPUT_PULLUP
  value: number      // digital: 0|1; PWM: 0-255
  isPwm: boolean
}

export interface ArduinoSimState {
  running: boolean
  pinStates: Record<number, ArduinoPinState>
  serialOutput: string[]
  error: string | null
}

export const EMPTY_ARDUINO_STATE: ArduinoSimState = {
  running: false,
  pinStates: {},
  serialOutput: [],
  error: null,
}

// Local SVG positions relative to Arduino center (0,0)
export function getArduinoLocalPinPos(portId: string): { x: number; y: number } | null {
  const dMatch = portId.match(/^D(\d+)$/)
  if (dMatch) {
    const n = parseInt(dMatch[1])
    if (n < 0 || n > 13) return null
    return { x: -84 + n * 13, y: -72 }
  }

  const aMatch = portId.match(/^A(\d+)$/)
  if (aMatch) {
    const n = parseInt(aMatch[1])
    if (n < 0 || n > 5) return null
    return { x: -32 + n * 13, y: 72 }
  }

  switch (portId) {
    case "GND": return { x: 110, y: -20 }
    case "5V":  return { x: 110, y: 0 }
    case "3V3": return { x: 110, y: 20 }
    case "VIN": return { x: 110, y: 40 }
    default: return null
  }
}

export const ARDUINO_ALL_PORTS: string[] = [
  ...ARDUINO_DIGITAL_PINS.map((n) => `D${n}`),
  ...ARDUINO_ANALOG_PINS.map((n) => `A${n}`),
  "GND", "5V", "3V3", "VIN",
]

export const DEFAULT_BLINK_CODE = `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}
`
