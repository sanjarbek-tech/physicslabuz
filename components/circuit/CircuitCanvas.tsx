"use client"

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  type PointerEvent,
  type MouseEvent as ReactMouseEvent,
} from "react"
import type {
  CircuitComponent,
  CircuitData,
  Connection,
  PortId,
} from "@/types/circuit"
import type { PhysicsResult } from "@/lib/circuit/engine"
import { COMPONENT_CONFIGS } from "@/types/circuit"
import { CircuitSymbol } from "./CircuitSymbol"
import { getArduinoLocalPinPos, ARDUINO_ALL_PORTS } from "@/lib/arduino/types"

interface Props {
  circuit: CircuitData
  physics: PhysicsResult
  onUpdate: (circuit: CircuitData) => void
  selectedId: string | null
  onSelect: (id: string | null) => void
}

interface DragState {
  componentId: string
  offsetX: number
  offsetY: number
}

interface WireState {
  fromId: string
  fromPort: PortId
  fromX: number
  fromY: number
  curX: number
  curY: number
}

const PORT_OFFSET = 40
const SNAP = 20

function snap(v: number): number {
  return Math.round(v / SNAP) * SNAP
}

function getPortPosition(
  comp: CircuitComponent,
  portId: PortId,
): { x: number; y: number } {
  if (comp.type === "arduino") {
    const local = getArduinoLocalPinPos(portId)
    if (local) return { x: comp.position.x + local.x, y: comp.position.y + local.y }
    return { x: comp.position.x, y: comp.position.y }
  }
  const offset = COMPONENT_CONFIGS[comp.type]?.portOffset ?? PORT_OFFSET
  const dx = portId === "port1" ? -offset : offset
  const cos = Math.cos((comp.rotation * Math.PI) / 180)
  const sin = Math.sin((comp.rotation * Math.PI) / 180)
  return {
    x: comp.position.x + dx * cos,
    y: comp.position.y + dx * sin,
  }
}

function manhattanPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): string {
  const mx = (x1 + x2) / 2
  return `M ${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`
}

export function CircuitCanvas({
  circuit,
  physics,
  onUpdate,
  selectedId,
  onSelect,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [drag, setDrag] = useState<DragState | null>(null)
  const [wire, setWire] = useState<WireState | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 1400, h: 700 })
  const panRef = useRef<{ startX: number; startY: number; vbStart: typeof viewBox } | null>(null)

  // SVG coordinate from client event
  function toSVG(clientX: number, clientY: number): { x: number; y: number } {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    const scaleX = viewBox.w / rect.width
    const scaleY = viewBox.h / rect.height
    return {
      x: (clientX - rect.left) * scaleX + viewBox.x,
      y: (clientY - rect.top) * scaleY + viewBox.y,
    }
  }

  // Pointer move
  const handlePointerMove = useCallback(
    (e: PointerEvent<SVGSVGElement>) => {
      const pos = toSVG(e.clientX, e.clientY)
      setMousePos(pos)

      if (drag) {
        const newX = snap(pos.x - drag.offsetX)
        const newY = snap(pos.y - drag.offsetY)
        onUpdate({
          ...circuit,
          components: circuit.components.map((c) =>
            c.id === drag.componentId
              ? { ...c, position: { x: newX, y: newY } }
              : c,
          ),
        })
      }

      if (wire) {
        setWire({ ...wire, curX: pos.x, curY: pos.y })
      }

      if (panRef.current && !drag && !wire) {
        const { startX, startY, vbStart } = panRef.current
        const dx = (e.clientX - startX) * (viewBox.w / (svgRef.current?.getBoundingClientRect().width ?? 1))
        const dy = (e.clientY - startY) * (viewBox.h / (svgRef.current?.getBoundingClientRect().height ?? 1))
        setViewBox({ ...vbStart, x: vbStart.x - dx, y: vbStart.y - dy })
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drag, wire, circuit, onUpdate, viewBox],
  )

  const handlePointerUp = useCallback(() => {
    setDrag(null)
    panRef.current = null
  }, [])

  function handleComponentPointerDown(
    e: PointerEvent<SVGGElement>,
    id: string,
  ) {
    e.stopPropagation()
    if (wire) return
    const pos = toSVG(e.clientX, e.clientY)
    const comp = circuit.components.find((c) => c.id === id)!
    setDrag({
      componentId: id,
      offsetX: pos.x - comp.position.x,
      offsetY: pos.y - comp.position.y,
    })
    onSelect(id)
  }

  function handlePortClick(
    e: ReactMouseEvent<SVGCircleElement>,
    compId: string,
    portId: PortId,
  ) {
    e.stopPropagation()
    const comp = circuit.components.find((c) => c.id === compId)!
    const portPos = getPortPosition(comp, portId)

    if (!wire) {
      setWire({
        fromId: compId,
        fromPort: portId,
        fromX: portPos.x,
        fromY: portPos.y,
        curX: portPos.x,
        curY: portPos.y,
      })
      return
    }

    // Complete connection
    if (wire.fromId === compId && wire.fromPort === portId) {
      setWire(null)
      return
    }

    // Check for duplicate connection
    const alreadyConnected = circuit.connections.some(
      (c) =>
        (c.from.componentId === wire.fromId &&
          c.from.portId === wire.fromPort &&
          c.to.componentId === compId &&
          c.to.portId === portId) ||
        (c.to.componentId === wire.fromId &&
          c.to.portId === wire.fromPort &&
          c.from.componentId === compId &&
          c.from.portId === portId),
    )

    if (!alreadyConnected) {
      const newConn: Connection = {
        id: `conn-${Date.now()}`, // eslint-disable-line react-hooks/purity
        from: { componentId: wire.fromId, portId: wire.fromPort },
        to: { componentId: compId, portId },
      }
      onUpdate({
        ...circuit,
        connections: [...circuit.connections, newConn],
      })
    }

    setWire(null)
  }

  function handleCanvasClick(e: ReactMouseEvent<SVGSVGElement>) {
    const t = e.target as Element
    if (t === svgRef.current || t.classList.contains("canvas-bg")) {
      onSelect(null)
      if (wire) setWire(null)
    }
  }

  function handleCanvasPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (e.target === svgRef.current || (e.target as Element).classList.contains("canvas-bg")) {
      panRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        vbStart: { ...viewBox },
      }
    }
  }

  function handleWheel(e: React.WheelEvent<SVGSVGElement>) {
    e.preventDefault()
    const pos = toSVG(e.clientX, e.clientY)
    const factor = e.deltaY > 0 ? 1.1 : 0.9
    const newW = Math.max(400, Math.min(3000, viewBox.w * factor))
    const newH = Math.max(200, Math.min(1500, viewBox.h * factor))
    const newX = pos.x - (pos.x - viewBox.x) * (newW / viewBox.w)
    const newY = pos.y - (pos.y - viewBox.y) * (newH / viewBox.h)
    setViewBox({ x: newX, y: newY, w: newW, h: newH })
  }

  function deleteConnection(id: string) {
    onUpdate({
      ...circuit,
      connections: circuit.connections.filter((c) => c.id !== id),
    })
  }

  function deleteComponent(id: string) {
    onUpdate({
      ...circuit,
      components: circuit.components.filter((c) => c.id !== id),
      connections: circuit.connections.filter(
        (c) => c.from.componentId !== id && c.to.componentId !== id,
      ),
    })
    onSelect(null)
  }

  function toggleSwitch(id: string) {
    onUpdate({
      ...circuit,
      components: circuit.components.map((c) =>
        c.id === id
          ? { ...c, properties: { ...c.properties, open: !c.properties.open } }
          : c,
      ),
    })
  }

  // Keyboard shortcut: Delete key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!selectedId) return
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        document.activeElement === document.body
      ) {
        deleteComponent(selectedId)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedId, circuit]) // eslint-disable-line react-hooks/exhaustive-deps

  const vbStr = `${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`

  return (
    <div className="relative w-full h-full bg-white overflow-hidden select-none">
      <svg
        ref={svgRef}
        className="w-full h-full touch-none"
        viewBox={vbStr}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={handleCanvasClick}
        onPointerDown={handleCanvasPointerDown}
        onWheel={handleWheel}
        style={{ cursor: wire ? "crosshair" : drag ? "grabbing" : "default" }}
        aria-label="Circuit canvas"
      >
        {/* Dot grid background */}
        <defs>
          <pattern id="grid" x="0" y="0" width={SNAP} height={SNAP} patternUnits="userSpaceOnUse">
            <circle cx={SNAP / 2} cy={SNAP / 2} r={0.8} fill="#E2E8F0" />
          </pattern>
        </defs>
        <rect
          className="canvas-bg"
          x={viewBox.x - 2000}
          y={viewBox.y - 2000}
          width={viewBox.w + 4000}
          height={viewBox.h + 4000}
          fill="url(#grid)"
        />

        {/* Connections */}
        {circuit.connections.map((conn) => {
          const fromComp = circuit.components.find((c) => c.id === conn.from.componentId)
          const toComp = circuit.components.find((c) => c.id === conn.to.componentId)
          if (!fromComp || !toComp) return null

          const p1 = getPortPosition(fromComp, conn.from.portId)
          const p2 = getPortPosition(toComp, conn.to.portId)
          const isActive =
            physics.componentStates[conn.from.componentId]?.active &&
            physics.componentStates[conn.to.componentId]?.active

          return (
            <g key={conn.id}>
              <path
                d={manhattanPath(p1.x, p1.y, p2.x, p2.y)}
                stroke={isActive ? "#2563EB" : "#94A3B8"}
                strokeWidth={isActive ? 2.5 : 2}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Clickable hit zone for deletion */}
              <path
                d={manhattanPath(p1.x, p1.y, p2.x, p2.y)}
                stroke="transparent"
                strokeWidth={12}
                fill="none"
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation()
                  deleteConnection(conn.id)
                }}
              />
            </g>
          )
        })}

        {/* Wire being drawn */}
        {wire && (
          <path
            d={manhattanPath(wire.fromX, wire.fromY, mousePos.x, mousePos.y)}
            stroke="#2563EB"
            strokeWidth={2}
            strokeDasharray="6 3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            pointerEvents="none"
          />
        )}

        {/* Components */}
        {circuit.components.map((comp) => {
          const isSelected = comp.id === selectedId
          const state = physics.componentStates[comp.id]
          const isWiring = !!wire
          const isArduino = comp.type === "arduino"

          return (
            <g
              key={comp.id}
              transform={`translate(${comp.position.x}, ${comp.position.y}) rotate(${comp.rotation})`}
            >
              {/* Selection indicator */}
              {isSelected && (
                isArduino ? (
                  <rect
                    x={-106} y={-78} width={224} height={164}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                    opacity={0.6}
                    rx={8}
                    pointerEvents="none"
                  />
                ) : (
                  <circle
                    cx={0} cy={0} r={52}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                    opacity={0.6}
                    pointerEvents="none"
                  />
                )
              )}

              {/* Drag area */}
              {isArduino ? (
                <rect
                  x={-100} y={-60} width={200} height={120}
                  fill="transparent"
                  className={drag?.componentId === comp.id ? "cursor-grabbing" : "cursor-grab"}
                  onPointerDown={(e) => handleComponentPointerDown(e, comp.id)}
                />
              ) : (
                <circle
                  cx={0} cy={0} r={50}
                  fill="transparent"
                  className={drag?.componentId === comp.id ? "cursor-grabbing" : "cursor-grab"}
                  onPointerDown={(e) => handleComponentPointerDown(e, comp.id)}
                />
              )}

              {/* Symbol — pointer events disabled so drag area below receives events */}
              <g pointerEvents="none">
                <CircuitSymbol
                  type={comp.type}
                  active={state?.active ?? false}
                  metadata={state?.metadata ?? {}}
                  properties={comp.properties}
                />
              </g>

              {/* Ports */}
              {isArduino ? (
                // Arduino: render all pin dots
                ARDUINO_ALL_PORTS.map((pinId) => {
                  const local = getArduinoLocalPinPos(pinId)
                  if (!local) return null
                  const isConn = circuit.connections.some(
                    (c) =>
                      (c.from.componentId === comp.id && c.from.portId === pinId) ||
                      (c.to.componentId === comp.id && c.to.portId === pinId),
                  )
                  return (
                    <PortDot
                      key={pinId}
                      x={local.x}
                      y={local.y}
                      isConnected={isConn}
                      isWiring={isWiring}
                      isSource={wire?.fromId === comp.id && wire?.fromPort === pinId}
                      onClick={(e) => handlePortClick(e, comp.id, pinId)}
                    />
                  )
                })
              ) : (
                <>
                  {/* Port 1 (left) */}
                  <PortDot
                    x={-PORT_OFFSET}
                    y={0}
                    isConnected={circuit.connections.some(
                      (c) =>
                        (c.from.componentId === comp.id && c.from.portId === "port1") ||
                        (c.to.componentId === comp.id && c.to.portId === "port1"),
                    )}
                    isWiring={isWiring}
                    isSource={wire?.fromId === comp.id && wire?.fromPort === "port1"}
                    onClick={(e) => handlePortClick(e, comp.id, "port1")}
                  />
                  {/* Port 2 (right) */}
                  <PortDot
                    x={PORT_OFFSET}
                    y={0}
                    isConnected={circuit.connections.some(
                      (c) =>
                        (c.from.componentId === comp.id && c.from.portId === "port2") ||
                        (c.to.componentId === comp.id && c.to.portId === "port2"),
                    )}
                    isWiring={isWiring}
                    isSource={wire?.fromId === comp.id && wire?.fromPort === "port2"}
                    onClick={(e) => handlePortClick(e, comp.id, "port2")}
                  />
                </>
              )}
            </g>
          )
        })}

        {/* Component action buttons (when selected) */}
        {selectedId && (() => {
          const comp = circuit.components.find((c) => c.id === selectedId)
          if (!comp) return null
          const isArduinoComp = comp.type === "arduino"
          // For Arduino: place button outside top-right of the board boundary
          const btnX = comp.position.x + (isArduinoComp ? 120 : 55)
          const btnY = comp.position.y + (isArduinoComp ? -88 : -55)
          return (
            <g transform={`translate(${btnX}, ${btnY})`}>
              {/* Delete button */}
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation()
                  deleteComponent(selectedId)
                }}
              >
                <circle cx={0} cy={0} r={12} fill="white" stroke="#FCA5A5" strokeWidth={1.5} />
                <text x={0} y={4} fontSize={12} fill="#EF4444" textAnchor="middle">×</text>
              </g>

              {/* Toggle switch */}
              {comp.type === "switch" && (
                <g
                  className="cursor-pointer"
                  transform="translate(28, 0)"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleSwitch(selectedId)
                  }}
                >
                  <circle cx={0} cy={0} r={12} fill="white" stroke="#BBF7D0" strokeWidth={1.5} />
                  <text x={0} y={4} fontSize={9} fill="#22C55E" textAnchor="middle">⚡</text>
                </g>
              )}
            </g>
          )
        })()}
      </svg>

      {/* Empty state */}
      {circuit.components.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-4xl mb-3 opacity-20">⚡</div>
            <p className="text-sm text-[#94A3B8] font-medium">
              Quyidagi paneldan komponentlar qo&apos;shing
            </p>
            <p className="text-xs text-[#CBD5E1] mt-1">
              So&apos;ng ularning portlarini bosib ulang
            </p>
          </div>
        </div>
      )}

      {/* Wire mode indicator */}
      {wire && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none">
          <div className="rounded-full bg-[#2563EB] text-white text-xs font-medium px-4 py-1.5 shadow-lg">
            Ulash uchun portni bosing — bekor qilish uchun sxemani bosing
          </div>
        </div>
      )}

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-1">
        <button
          className="size-8 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] text-sm font-bold hover:bg-[#F8FAFC] transition-colors shadow-sm"
          onClick={() => setViewBox((v) => ({ ...v, w: v.w * 0.85, h: v.h * 0.85 }))}
          aria-label="Kattalashtirish"
        >
          +
        </button>
        <button
          className="size-8 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] text-sm font-bold hover:bg-[#F8FAFC] transition-colors shadow-sm"
          onClick={() => setViewBox((v) => ({ ...v, w: v.w * 1.15, h: v.h * 1.15 }))}
          aria-label="Kichiklashtirish"
        >
          −
        </button>
        <button
          className="size-8 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] text-xs font-bold hover:bg-[#F8FAFC] transition-colors shadow-sm"
          onClick={() => setViewBox({ x: 0, y: 0, w: 1400, h: 700 })}
          aria-label="Ko'rinishni tiklash"
        >
          ⊡
        </button>
      </div>
    </div>
  )
}

function PortDot({
  x,
  y,
  isConnected,
  isWiring,
  isSource,
  onClick,
}: {
  x: number
  y: number
  isConnected: boolean
  isWiring: boolean
  isSource: boolean
  onClick: (e: ReactMouseEvent<SVGCircleElement>) => void
}) {
  return (
    <circle
      cx={x}
      cy={y}
      r={isWiring ? 7 : 5}
      fill={isSource ? "#2563EB" : isConnected ? "#94A3B8" : "white"}
      stroke={isSource ? "#1d4ed8" : isWiring ? "#2563EB" : "#94A3B8"}
      strokeWidth={isWiring ? 2 : 1.5}
      className="cursor-pointer transition-all"
      onClick={onClick}
      style={{ opacity: isWiring || isConnected ? 1 : 0.5 }}
    />
  )
}
