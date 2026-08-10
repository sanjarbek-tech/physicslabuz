"use client"

import { type ComponentType } from "@/types/circuit"
import { PWM_PINS, ARDUINO_DIGITAL_PINS, ARDUINO_ANALOG_PINS } from "@/lib/arduino/types"

interface CircuitSymbolProps {
  type: ComponentType
  scale?: number
  active?: boolean
  metadata?: Record<string, boolean | number | string>
  properties?: Record<string, number | string | boolean | undefined>
}

const SCALE = 80

function scaledPath(points: { x: number; y: number }[]): string {
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x * SCALE} ${p.y * SCALE}`)
    .join(" ")
}

export function CircuitSymbol({
  type,
  active = false,
  metadata = {},
  properties = {},
}: CircuitSymbolProps) {
  const strokeColor = "#0B1220"
  const activeColor = "#2563EB"

  switch (type) {
    case "battery":
      return (
        <g>
          {/* long line = positive terminal side */}
          <line x1={-40} y1={-16} x2={-40} y2={16} stroke={strokeColor} strokeWidth={3} strokeLinecap="round" />
          {/* short line = negative terminal side */}
          <line x1={-24} y1={-10} x2={-24} y2={10} stroke={strokeColor} strokeWidth={2} strokeLinecap="round" />
          {/* wire segments */}
          <line x1={-40} y1={0} x2={-SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={-24} y1={0} x2={-12} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Second cell */}
          <line x1={-4} y1={-16} x2={-4} y2={16} stroke={strokeColor} strokeWidth={3} strokeLinecap="round" />
          <line x1={12} y1={-10} x2={12} y2={10} stroke={strokeColor} strokeWidth={2} strokeLinecap="round" />
          <line x1={-12} y1={0} x2={-4} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={12} y1={0} x2={SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Plus/minus labels */}
          <text x={-SCALE / 2 + 3} y={-20} fontSize={10} fill="#2563EB" fontWeight="600">+</text>
          <text x={SCALE / 2 - 10} y={-20} fontSize={10} fill="#64748B">−</text>
          {/* Voltage label */}
          <text x={0} y={28} fontSize={9} fill="#64748B" textAnchor="middle">
            {properties.voltage ?? 9}V
          </text>
        </g>
      )

    case "resistor": {
      const r = properties.resistance ?? 330
      const zigzag = [
        { x: -0.5, y: 0 }, { x: -0.28, y: 0 },
        { x: -0.22, y: -0.15 }, { x: -0.14, y: 0.15 },
        { x: -0.06, y: -0.15 }, { x: 0.02, y: 0.15 },
        { x: 0.10, y: -0.15 }, { x: 0.18, y: 0.15 },
        { x: 0.22, y: 0 }, { x: 0.5, y: 0 },
      ]
      return (
        <g>
          <path
            d={scaledPath(zigzag)}
            fill="none"
            stroke={active ? activeColor : strokeColor}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x={0} y={26} fontSize={9} fill="#64748B" textAnchor="middle">
            {Number(r) >= 1000 ? `${Number(r) / 1000}kΩ` : `${r}Ω`}
          </text>
        </g>
      )
    }

    case "led": {
      const lit = metadata?.illuminated === true || active
      const ledColor = properties.color === "green" ? "#22C55E"
        : properties.color === "blue" ? "#2563EB"
        : "#FB923C" // default red/orange
      return (
        <g>
          {/* Wire leads */}
          <line x1={-SCALE / 2} y1={0} x2={-22} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={22} y1={0} x2={SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Triangle */}
          <polygon
            points="-22,-16 -22,16 22,0"
            fill={lit ? ledColor : "none"}
            stroke={lit ? ledColor : strokeColor}
            strokeWidth={1.5}
            strokeLinejoin="round"
            opacity={lit ? 0.9 : 1}
          />
          {/* Cathode bar */}
          <line x1={22} y1={-16} x2={22} y2={16} stroke={strokeColor} strokeWidth={2} strokeLinecap="round" />
          {/* Glow rays when lit */}
          {lit && (
            <>
              <line x1={28} y1={-12} x2={36} y2={-20} stroke={ledColor} strokeWidth={1.5} strokeLinecap="round" opacity={0.8} />
              <line x1={34} y1={-4} x2={42} y2={-8} stroke={ledColor} strokeWidth={1.5} strokeLinecap="round" opacity={0.8} />
              <line x1={34} y1={4} x2={42} y2={8} stroke={ledColor} strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
            </>
          )}
          {/* Glow halo when lit */}
          {lit && (
            <circle cx={0} cy={0} r={28} fill={ledColor} opacity={0.08} />
          )}
        </g>
      )
    }

    case "capacitor": {
      const c = properties.capacitance ?? 100
      return (
        <g>
          {/* Wire leads */}
          <line x1={-SCALE / 2} y1={0} x2={-8} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={8} y1={0} x2={SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Plates */}
          <line x1={-8} y1={-18} x2={-8} y2={18} stroke={strokeColor} strokeWidth={3} strokeLinecap="round" />
          <line x1={8} y1={-18} x2={8} y2={18} stroke={strokeColor} strokeWidth={2} strokeLinecap="round" />
          {/* + sign for polarized */}
          <text x={-18} y={-20} fontSize={9} fill="#2563EB" fontWeight="600">+</text>
          <text x={0} y={28} fontSize={9} fill="#64748B" textAnchor="middle">
            {c}µF
          </text>
        </g>
      )
    }

    case "switch": {
      const isOpen = metadata?.open !== false && properties.open !== false
      return (
        <g>
          {/* Wire leads */}
          <line x1={-SCALE / 2} y1={0} x2={-20} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={20} y1={0} x2={SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Contact dots */}
          <circle cx={-20} cy={0} r={3} fill={strokeColor} />
          <circle cx={20} cy={0} r={3} fill={strokeColor} />
          {/* Switch arm */}
          {isOpen ? (
            <line x1={-20} y1={0} x2={14} y2={-16} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          ) : (
            <line x1={-20} y1={0} x2={20} y2={0} stroke={activeColor} strokeWidth={1.5} strokeLinecap="round" />
          )}
          <text x={0} y={22} fontSize={9} fill={isOpen ? "#F59E0B" : "#22C55E"} textAnchor="middle">
            {isOpen ? "OCHIQ" : "YOPIQ"}
          </text>
        </g>
      )
    }

    case "diode": {
      return (
        <g>
          {/* Wire leads */}
          <line x1={-SCALE / 2} y1={0} x2={-20} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={20} y1={0} x2={SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Triangle */}
          <polygon
            points="-20,-14 -20,14 20,0"
            fill={active ? "#EFF6FF" : "#F8FAFC"}
            stroke={active ? activeColor : strokeColor}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          {/* Cathode bar */}
          <line x1={20} y1={-14} x2={20} y2={14} stroke={strokeColor} strokeWidth={2} strokeLinecap="round" />
          <text x={0} y={26} fontSize={9} fill="#64748B" textAnchor="middle">Diod</text>
        </g>
      )
    }

    case "motor": {
      const spinning = metadata?.spinning === true || active
      return (
        <g>
          {/* Wire leads */}
          <line x1={-SCALE / 2} y1={0} x2={-24} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={24} y1={0} x2={SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Circle */}
          <circle
            cx={0}
            cy={0}
            r={24}
            fill={spinning ? "#EFF6FF" : "#F8FAFC"}
            stroke={spinning ? activeColor : strokeColor}
            strokeWidth={1.5}
          />
          {/* M label */}
          <text
            x={0}
            y={5}
            fontSize={14}
            fontWeight="700"
            fill={spinning ? activeColor : strokeColor}
            textAnchor="middle"
          >
            M
          </text>
          {spinning && (
            <text x={0} y={40} fontSize={9} fill="#22C55E" textAnchor="middle">aylanmoqda</text>
          )}
        </g>
      )
    }

    case "lamp": {
      const glowing = metadata?.glowing === true || active
      return (
        <g>
          {/* Wire leads */}
          <line x1={-SCALE / 2} y1={0} x2={-24} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={24} y1={0} x2={SCALE / 2} y2={0} stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {/* Outer circle */}
          <circle
            cx={0}
            cy={0}
            r={24}
            fill={glowing ? "#FFFBEB" : "#F8FAFC"}
            stroke={glowing ? "#F59E0B" : strokeColor}
            strokeWidth={1.5}
          />
          {/* X inside */}
          <line x1={-14} y1={-14} x2={14} y2={14} stroke={glowing ? "#F59E0B" : strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          <line x1={14} y1={-14} x2={-14} y2={14} stroke={glowing ? "#F59E0B" : strokeColor} strokeWidth={1.5} strokeLinecap="round" />
          {glowing && (
            <>
              <circle cx={0} cy={0} r={32} fill="#FEF08A" opacity={0.15} />
              <text x={0} y={42} fontSize={9} fill="#F59E0B" textAnchor="middle">yonmoqda</text>
            </>
          )}
        </g>
      )
    }

    case "arduino": {
      // Board body: 200×120 centered at 0,0
      const W = 100, H = 60
      const isRunning = metadata?.running === true || active

      return (
        <g>
          {/* PCB body */}
          <rect
            x={-W} y={-H} width={W * 2} height={H * 2} rx={6}
            fill={isRunning ? "#1a3a1a" : "#1e3a1e"}
            stroke={isRunning ? "#22C55E" : "#166534"}
            strokeWidth={2}
          />
          {/* Logo area */}
          <rect x={-55} y={-18} width={50} height={36} rx={3} fill="#0f2d0f" opacity={0.6} />
          <text x={-30} y={6} fontSize={9} fontWeight="700" fill="#22C55E" textAnchor="middle" fontFamily="monospace">
            Arduino
          </text>
          <text x={-30} y={17} fontSize={7} fill="#4ade80" textAnchor="middle" fontFamily="monospace">
            UNO
          </text>

          {/* Running indicator */}
          {isRunning && (
            <circle cx={52} cy={-30} r={5} fill="#22C55E" opacity={0.9}>
              <animate attributeName="opacity" values="0.9;0.3;0.9" dur="1s" repeatCount="indefinite" />
            </circle>
          )}

          {/* USB connector stub */}
          <rect x={-W} y={-12} width={10} height={24} rx={2} fill="#94A3B8" opacity={0.6} />

          {/* Digital pin stubs at top */}
          {ARDUINO_DIGITAL_PINS.map((n) => {
            const x = -84 + n * 13
            const isPwm = PWM_PINS.has(n)
            const pinActive = metadata?.[`D${n}`] === 1 || metadata?.[`D${n}active`]
            return (
              <g key={`D${n}`}>
                <line
                  x1={x} y1={-H} x2={x} y2={-H - 12}
                  stroke={pinActive ? "#22C55E" : "#94A3B8"}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                {/* Pin label inside board */}
                <text
                  x={x} y={-H + 10} fontSize={5.5}
                  fill={isPwm ? "#4ade80" : "#86efac"}
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {isPwm ? `~${n}` : n}
                </text>
              </g>
            )
          })}

          {/* Analog pin stubs at bottom */}
          {ARDUINO_ANALOG_PINS.map((n) => {
            const x = -32 + n * 13
            return (
              <g key={`A${n}`}>
                <line x1={x} y1={H} x2={x} y2={H + 12} stroke="#94A3B8" strokeWidth={2} strokeLinecap="round" />
                <text x={x} y={H - 4} fontSize={5.5} fill="#86efac" textAnchor="middle" fontFamily="monospace">
                  A{n}
                </text>
              </g>
            )
          })}

          {/* Power pin stubs at right */}
          {(["GND", "5V", "3V3", "VIN"] as const).map((label, i) => {
            const y = -20 + i * 20
            const color = label === "GND" ? "#64748B" : label === "5V" ? "#EF4444" : label === "3V3" ? "#F59E0B" : "#8B5CF6"
            return (
              <g key={label}>
                <line x1={W} y1={y} x2={W + 10} y2={y} stroke={color} strokeWidth={2} strokeLinecap="round" />
                <text x={W - 4} y={y + 4} fontSize={5.5} fill={color} textAnchor="end" fontFamily="monospace">
                  {label}
                </text>
              </g>
            )
          })}

          {/* Reset button */}
          <circle cx={72} cy={30} r={5} fill="#1D4ED8" stroke="#3B82F6" strokeWidth={1} />
          <text x={72} y={43} fontSize={5} fill="#93C5FD" textAnchor="middle">RST</text>
        </g>
      )
    }

    default:
      return (
        <g>
          <rect x={-30} y={-15} width={60} height={30} rx={4} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={1.5} />
          <text x={0} y={4} fontSize={10} fill="#64748B" textAnchor="middle">{type}</text>
        </g>
      )
  }
}
