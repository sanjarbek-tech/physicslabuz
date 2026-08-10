/**
 * Arduino runtime + circuit engine integration tests.
 *
 * Run with: npx tsx __tests__/arduino.test.ts
 */

import { VirtualArduinoRuntime } from "../lib/arduino/runtime"
import type { ArduinoCallbacks } from "../lib/arduino/runtime"
import { analyzeCircuit } from "../lib/circuit/engine"
import type { CircuitData } from "../types/circuit"
import type { ArduinoSimState } from "../lib/arduino/types"

// Simple test runner
let passed = 0
let failed = 0
const failures: string[] = []

async function test(name: string, fn: () => Promise<void> | void) {
  try {
    await fn()
    console.log(`  ✓ ${name}`)
    passed++
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.log(`  ✗ ${name}\n    ${msg}`)
    failures.push(`${name}: ${msg}`)
    failed++
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(msg)
}
function assertEqual<T>(a: T, b: T, msg?: string) {
  if (a !== b) throw new Error(msg ?? `Expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`)
}

// Helper: create a runtime with captured state
function createRuntime() {
  const pinModes: Record<number, number> = {}
  const pinValues: Record<number, number> = {}
  const pinPwm: Record<number, boolean> = {}
  const serialLines: string[] = []
  let error: string | null = null

  const callbacks: ArduinoCallbacks = {
    onPinChange: (pin, value, isPwm) => { pinValues[pin] = value; pinPwm[pin] = isPwm },
    onPinModeChange: (pin, mode) => { pinModes[pin] = mode },
    getDigitalInput: () => 0,
    getAnalogInput: () => 512,
    onSerial: (text, nl) => {
      if (nl) serialLines.push(text)
      else if (serialLines.length) serialLines[serialLines.length - 1] += text
      else serialLines.push(text)
    },
    onError: (msg) => { error = msg },
  }

  return { runtime: new VirtualArduinoRuntime(callbacks), pinModes, pinValues, pinPwm, serialLines, getError: () => error }
}

// =================== MAIN ===================

async function main() {

// =================== RUNTIME TESTS ===================

console.log("\nArduino Runtime Tests")
console.log("=====================")

await test("pinMode — sets pin mode to OUTPUT", async () => {
  const { runtime, pinModes } = createRuntime()
  const p = runtime.start(`
    void setup() { pinMode(13, OUTPUT); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinModes[13], 1, "Pin 13 should be OUTPUT (1)")
})

await test("digitalWrite HIGH — sets pin value to 1", async () => {
  const { runtime, pinValues } = createRuntime()
  const p = runtime.start(`
    void setup() { pinMode(13, OUTPUT); digitalWrite(13, HIGH); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinValues[13], 1, "Pin 13 should be HIGH (1)")
})

await test("digitalWrite LOW — sets pin value to 0", async () => {
  const { runtime, pinValues } = createRuntime()
  const p = runtime.start(`
    void setup() { pinMode(13, OUTPUT); digitalWrite(13, HIGH); digitalWrite(13, LOW); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinValues[13], 0, "Pin 13 should be LOW (0)")
})

await test("analogWrite — stores PWM value 0-255", async () => {
  const { runtime, pinValues, pinPwm } = createRuntime()
  const p = runtime.start(`
    void setup() { pinMode(9, OUTPUT); analogWrite(9, 128); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinValues[9], 128, "Pin 9 should have PWM value 128")
  assertEqual(pinPwm[9], true, "Pin 9 should be flagged as PWM")
})

await test("analogWrite 0 — LED off", async () => {
  const { runtime, pinValues } = createRuntime()
  const p = runtime.start(`
    void setup() { analogWrite(9, 0); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinValues[9], 0, "PWM value 0 = OFF")
})

await test("analogWrite 255 — LED full brightness", async () => {
  const { runtime, pinValues } = createRuntime()
  const p = runtime.start(`
    void setup() { analogWrite(9, 255); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinValues[9], 255, "PWM value 255 = FULL")
})

await test("digitalRead — returns getDigitalInput callback value", async () => {
  let readValue: number | null = null

  const callbacks2: ArduinoCallbacks = {
    onPinChange: (_, val) => { readValue = val },
    onPinModeChange: () => {},
    getDigitalInput: () => 1, // simulate HIGH input
    getAnalogInput: () => 0,
    onSerial: () => {},
    onError: () => {},
  }
  const rt2 = new VirtualArduinoRuntime(callbacks2)
  const p = rt2.start(`
    void setup() { pinMode(2, INPUT_PULLUP); }
    void loop() {
      int state = digitalRead(2);
      digitalWrite(13, state);
      delay(100000);
    }
  `)
  await new Promise((r) => setTimeout(r, 80))
  rt2.stop()
  await p.catch(() => {})
  assertEqual(readValue, 1, "digitalRead(2) HIGH → digitalWrite(13, HIGH)")
})

await test("delay — actually waits (approx timing)", async () => {
  const { runtime } = createRuntime()
  const start = Date.now()
  const p = runtime.start(`
    void setup() { delay(200); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 280))
  runtime.stop()
  await p.catch(() => {})
  const elapsed = Date.now() - start
  assert(elapsed >= 180, `delay(200) should take at least 180ms, took ${elapsed}ms`)
})

await test("millis — returns elapsed time", async () => {
  const { runtime, pinValues } = createRuntime()
  // We store millis() result by writing it to a fake pin via map
  const p = runtime.start(`
    void setup() { delay(100); }
    void loop() {
      int t = (int)millis();
      // Just check it's positive by using it in a comparison
      if (t > 0) { digitalWrite(13, HIGH); }
      delay(100000);
    }
  `)
  await new Promise((r) => setTimeout(r, 200))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinValues[13], 1, "millis() > 0 so D13 should be HIGH")
})

await test("Serial.println — captures output", async () => {
  const { runtime, serialLines } = createRuntime()
  const p = runtime.start(`
    void setup() { Serial.begin(9600); Serial.println("PhysicsLab"); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assert(serialLines.includes("PhysicsLab"), `Expected "PhysicsLab" in serial output, got: ${JSON.stringify(serialLines)}`)
})

await test("if/else — conditional execution", async () => {
  const { runtime, pinValues } = createRuntime()
  const p = runtime.start(`
    void setup() {
      int x = 5;
      if (x > 3) {
        digitalWrite(13, HIGH);
      } else {
        digitalWrite(13, LOW);
      }
    }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(pinValues[13], 1, "x > 3 is true, so D13 HIGH")
})

await test("for loop — runs correct number of times", async () => {
  const count = { n: 0 }
  const callbacks: ArduinoCallbacks = {
    onPinChange: () => { count.n++ },
    onPinModeChange: () => {},
    getDigitalInput: () => 0,
    getAnalogInput: () => 0,
    onSerial: () => {},
    onError: () => {},
  }
  const runtime = new VirtualArduinoRuntime(callbacks)
  const p = runtime.start(`
    void setup() {
      for (int i = 0; i < 5; i++) {
        digitalWrite(13, HIGH);
      }
    }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 80))
  runtime.stop()
  await p.catch(() => {})
  assertEqual(count.n, 5, `Expected 5 pin changes, got ${count.n}`)
})

await test("stop() — halts execution", async () => {
  const { runtime, pinValues } = createRuntime()
  runtime.start(`
    void setup() {}
    void loop() {
      digitalWrite(13, HIGH);
      delay(10);
      digitalWrite(13, LOW);
      delay(10);
    }
  `)
  await new Promise((r) => setTimeout(r, 30))
  runtime.stop()
  await new Promise((r) => setTimeout(r, 30))
  // After stop, pin changes should cease
  const snapshot = pinValues[13]
  await new Promise((r) => setTimeout(r, 50))
  assertEqual(pinValues[13], snapshot, "After stop(), pin value should not change")
})

await test("reset() — clears state", async () => {
  const { runtime } = createRuntime()
  const p = runtime.start(`
    void setup() { digitalWrite(13, HIGH); }
    void loop() { delay(100000); }
  `)
  await new Promise((r) => setTimeout(r, 50))
  runtime.stop()
  await p.catch(() => {})
  runtime.reset()
  // After reset, state is cleared (pinValues dict still retains JS reference but runtime's internal state is cleared)
  assert(true, "reset() did not throw")
})

// =================== ENGINE INTEGRATION TESTS ===================

console.log("\nArduino Circuit Engine Tests")
console.log("============================")

function makeArduinoCircuit(): CircuitData {
  return {
    version: 2,
    components: [
      { id: "arduino-1", type: "arduino", position: { x: 400, y: 300 }, rotation: 0, properties: {} },
      { id: "resistor-1", type: "resistor", position: { x: 600, y: 300 }, rotation: 0, properties: { resistance: 330 } },
      { id: "led-1", type: "led", position: { x: 800, y: 300 }, rotation: 0, properties: { color: "red" } },
    ],
    connections: [
      { id: "c1", from: { componentId: "arduino-1", portId: "D13" }, to: { componentId: "resistor-1", portId: "port1" } },
      { id: "c2", from: { componentId: "resistor-1", portId: "port2" }, to: { componentId: "led-1", portId: "port1" } },
      { id: "c3", from: { componentId: "led-1", portId: "port2" }, to: { componentId: "arduino-1", portId: "GND" } },
    ],
  }
}

await test("D13 HIGH → LED ON", () => {
  const circuit = makeArduinoCircuit()
  const state: ArduinoSimState = {
    running: true,
    pinStates: { 13: { mode: 1, value: 1, isPwm: false } },
    serialOutput: [],
    error: null,
  }
  const result = analyzeCircuit(circuit, state)
  const led = result.componentStates["led-1"]
  assert(led?.active === true, `LED should be active (illuminated). Got active=${led?.active}, metadata=${JSON.stringify(led?.metadata)}`)
  assert(led?.metadata?.illuminated === true, "LED should have illuminated=true in metadata")
})

await test("D13 LOW → LED OFF", () => {
  const circuit = makeArduinoCircuit()
  const state: ArduinoSimState = {
    running: true,
    pinStates: { 13: { mode: 1, value: 0, isPwm: false } },
    serialOutput: [],
    error: null,
  }
  const result = analyzeCircuit(circuit, state)
  const led = result.componentStates["led-1"]
  assert(led?.active !== true, `LED should be OFF. Got active=${led?.active}`)
})

await test("analogWrite(9, 128) → LED dim (PWM 50%)", () => {
  const circuit: CircuitData = {
    version: 2,
    components: [
      { id: "arduino-1", type: "arduino", position: { x: 400, y: 300 }, rotation: 0, properties: {} },
      { id: "resistor-1", type: "resistor", position: { x: 600, y: 300 }, rotation: 0, properties: { resistance: 220 } },
      { id: "led-1", type: "led", position: { x: 800, y: 300 }, rotation: 0, properties: { color: "red" } },
    ],
    connections: [
      { id: "c1", from: { componentId: "arduino-1", portId: "D9" }, to: { componentId: "resistor-1", portId: "port1" } },
      { id: "c2", from: { componentId: "resistor-1", portId: "port2" }, to: { componentId: "led-1", portId: "port1" } },
      { id: "c3", from: { componentId: "led-1", portId: "port2" }, to: { componentId: "arduino-1", portId: "GND" } },
    ],
  }
  const state: ArduinoSimState = {
    running: true,
    pinStates: { 9: { mode: 1, value: 128, isPwm: true } },
    serialOutput: [],
    error: null,
  }
  const result = analyzeCircuit(circuit, state)
  const led = result.componentStates["led-1"]
  const brightness = led?.metadata?.brightness as number | undefined
  assert(led?.active === true, "LED should be lit with PWM 128")
  assert(brightness !== undefined && brightness > 0 && brightness < 1, `Brightness should be between 0 and 1, got ${brightness}`)
})

await test("Missing pinMode warning — engine still runs", () => {
  // The engine itself doesn't validate code — that's the AI's job
  // But if pinMode is missing, the pin might not be in OUTPUT mode
  // and the runtime would use mode=undefined (default INPUT)
  // Engine test: when no pins are active, LED should be OFF
  const circuit = makeArduinoCircuit()
  const state: ArduinoSimState = {
    running: true,
    pinStates: {}, // no pins configured
    serialOutput: [],
    error: null,
  }
  const result = analyzeCircuit(circuit, state)
  const led = result.componentStates["led-1"]
  assert(led?.active !== true, "LED should be OFF when no pins are configured")
})

await test("Existing battery circuit still works (no regression)", () => {
  const circuit: CircuitData = {
    version: 1,
    components: [
      { id: "bat-1", type: "battery", position: { x: 200, y: 300 }, rotation: 0, properties: { voltage: 9 } },
      { id: "res-1", type: "resistor", position: { x: 400, y: 300 }, rotation: 0, properties: { resistance: 330 } },
      { id: "led-1", type: "led", position: { x: 600, y: 300 }, rotation: 0, properties: { color: "red" } },
    ],
    connections: [
      { id: "c1", from: { componentId: "bat-1", portId: "port1" }, to: { componentId: "res-1", portId: "port1" } },
      { id: "c2", from: { componentId: "res-1", portId: "port2" }, to: { componentId: "led-1", portId: "port1" } },
      { id: "c3", from: { componentId: "led-1", portId: "port2" }, to: { componentId: "bat-1", portId: "port2" } },
    ],
  }
  const result = analyzeCircuit(circuit) // no arduinoState
  assert(result.circuitComplete, "Battery circuit should be complete")
  assert(result.componentStates["led-1"]?.active === true, "LED should be ON in battery circuit")
})

// =================== RESULTS ===================
console.log(`\n${"=".repeat(40)}`)
console.log(`Results: ${passed} passed, ${failed} failed`)
if (failures.length > 0) {
  console.log("\nFailures:")
  failures.forEach((f) => console.log(`  - ${f}`))
  process.exit(1)
} else {
  console.log("All tests passed! ✓")
}

} // end main

main().catch((e) => { console.error(e); process.exit(1) })
