"use client"

import { useMemo } from "react"
import { CircuitSymbol } from "./CircuitSymbol"
import type { CircuitData } from "@/types/circuit"
import type { PhysicsResult } from "@/lib/circuit/engine"
import { COMPONENT_CONFIGS } from "@/types/circuit"

interface Props {
  circuit: CircuitData
  physics: PhysicsResult
}

/**
 * TSCircuitBoard: schematic overview using schematic-symbols primitives.
 * This component renders a read-only circuit schematic powered by tscircuit's
 * underlying schematic-symbols library, which provides standardized IEC/IEEE
 * circuit symbols.
 */
export function TSCircuitBoard({ circuit, physics }: Props) {
  const layout = useMemo(() => computeSchematicLayout(circuit), [circuit])

  if (circuit.components.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-[#94A3B8] text-sm">
        No components to display
      </div>
    )
  }

  return (
    <div className="relative w-full h-full overflow-auto bg-white">
      <svg
        viewBox={`${layout.minX - 60} ${layout.minY - 60} ${layout.width + 120} ${layout.height + 120}`}
        className="w-full h-full"
        style={{ minHeight: "200px" }}
        aria-label="Circuit schematic"
      >
        <defs>
          <pattern id="sch-grid" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.6" fill="#E2E8F0" />
          </pattern>
        </defs>
        <rect
          x={layout.minX - 1000}
          y={layout.minY - 1000}
          width={layout.width + 2000}
          height={layout.height + 2000}
          fill="url(#sch-grid)"
        />

        {/* Connections */}
        {circuit.connections.map((conn) => {
          const fromComp = circuit.components.find((c) => c.id === conn.from.componentId)
          const toComp = circuit.components.find((c) => c.id === conn.to.componentId)
          if (!fromComp || !toComp) return null

          const fromOffset = COMPONENT_CONFIGS[fromComp.type]?.portOffset ?? 40
          const toOffset = COMPONENT_CONFIGS[toComp.type]?.portOffset ?? 40

          const x1 = fromComp.position.x + (conn.from.portId === "port1" ? -fromOffset : fromOffset)
          const y1 = fromComp.position.y
          const x2 = toComp.position.x + (conn.to.portId === "port1" ? -toOffset : toOffset)
          const y2 = toComp.position.y

          const active =
            physics.componentStates[conn.from.componentId]?.active &&
            physics.componentStates[conn.to.componentId]?.active

          const mx = (x1 + x2) / 2
          const d = `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`

          return (
            <path
              key={conn.id}
              d={d}
              stroke={active ? "#2563EB" : "#94A3B8"}
              strokeWidth={active ? 2 : 1.5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        })}

        {/* Components */}
        {circuit.components.map((comp) => {
          const state = physics.componentStates[comp.id]
          return (
            <g
              key={comp.id}
              transform={`translate(${comp.position.x}, ${comp.position.y}) rotate(${comp.rotation})`}
            >
              <CircuitSymbol
                type={comp.type}
                active={state?.active ?? false}
                metadata={state?.metadata ?? {}}
                properties={comp.properties}
              />
              <text
                x={0}
                y={-44}
                fontSize={10}
                fill="#64748B"
                textAnchor="middle"
              >
                {comp.id.replace(/-\d+$/, "")}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="absolute bottom-2 left-2 text-[10px] text-[#CBD5E1] font-mono">
        powered by schematic-symbols
      </div>
    </div>
  )
}

function computeSchematicLayout(circuit: CircuitData) {
  if (circuit.components.length === 0) {
    return { minX: 0, minY: 0, width: 400, height: 300 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const comp of circuit.components) {
    const offset = COMPONENT_CONFIGS[comp.type]?.portOffset ?? 40
    minX = Math.min(minX, comp.position.x - offset - 10)
    maxX = Math.max(maxX, comp.position.x + offset + 10)
    minY = Math.min(minY, comp.position.y - 40)
    maxY = Math.max(maxY, comp.position.y + 40)
  }

  return {
    minX,
    minY,
    width: Math.max(400, maxX - minX),
    height: Math.max(300, maxY - minY),
  }
}
