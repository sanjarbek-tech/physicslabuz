"use client"

import dynamic from "next/dynamic"
import { useRef, useCallback } from "react"
import type { editor } from "monaco-editor"

// Monaco must be loaded client-side only
const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  { ssr: false, loading: () => <EditorPlaceholder /> },
)

interface Props {
  code: string
  onCodeChange: (code: string) => void
  running: boolean
  onRun: () => void
  onStop: () => void
  onReset: () => void
  error: string | null
}

export function ArduinoCodeEditor({ code, onCodeChange, running, onRun, onStop, onReset, error }: Props) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)

  const handleMount = useCallback((ed: editor.IStandaloneCodeEditor) => {
    editorRef.current = ed
  }, [])

  const handleChange = useCallback((value: string | undefined) => {
    if (value !== undefined) onCodeChange(value)
  }, [onCodeChange])

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Panel header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#E2E8F0] flex-shrink-0">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 16 16" fill="none" className="size-4 text-[#2563EB]">
            <rect x="1" y="1" width="14" height="14" rx="3" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.2"/>
            <path d="M4 8l2.5-2.5M4 8l2.5 2.5M8.5 5.5l3 2.5-3 2.5" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-xs font-semibold text-[#0B1220]">Arduino Kodi</span>
        </div>
        <div className="flex items-center gap-1">
          {/* Run */}
          <button
            onClick={onRun}
            disabled={running}
            className="h-6 inline-flex items-center gap-1 rounded-md bg-[#22C55E] px-2 text-[10px] font-semibold text-white hover:bg-[#16a34a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Ishga tushirish"
          >
            <svg viewBox="0 0 8 10" fill="currentColor" className="size-2">
              <path d="M0 0l8 5-8 5V0z"/>
            </svg>
            Run
          </button>
          {/* Stop */}
          <button
            onClick={onStop}
            disabled={!running}
            className="h-6 inline-flex items-center gap-1 rounded-md bg-[#EF4444] px-2 text-[10px] font-semibold text-white hover:bg-[#DC2626] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="To'xtatish"
          >
            <svg viewBox="0 0 8 8" fill="currentColor" className="size-2">
              <rect width="8" height="8" rx="1"/>
            </svg>
            Stop
          </button>
          {/* Reset */}
          <button
            onClick={onReset}
            className="h-6 inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 text-[10px] font-medium text-[#64748B] hover:bg-[#F8FAFC] transition-colors"
            title="Qayta tiklash"
          >
            <svg viewBox="0 0 16 16" fill="none" className="size-3">
              <path d="M2 8a6 6 0 0 1 10.5-4M14 8a6 6 0 0 1-10.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M12 4h2.5V1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Reset
          </button>
        </div>
      </div>

      {/* Running status bar */}
      {running && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#F0FDF4] border-b border-[#BBF7D0] flex-shrink-0">
          <span className="size-1.5 rounded-full bg-[#22C55E] animate-pulse" />
          <span className="text-[10px] font-medium text-[#16a34a]">Ishlayapti…</span>
        </div>
      )}

      {/* Error bar */}
      {error && (
        <div className="px-3 py-1.5 bg-[#FFF1F2] border-b border-[#FECDD3] flex-shrink-0">
          <p className="text-[10px] text-[#EF4444] font-mono leading-relaxed">{error}</p>
        </div>
      )}

      {/* Monaco editor */}
      <div className="flex-1 min-h-0">
        <MonacoEditor
          language="cpp"
          value={code}
          onChange={handleChange}
          onMount={handleMount}
          theme="vs"
          options={{
            fontSize: 12,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: "on",
            wordWrap: "on",
            automaticLayout: true,
            padding: { top: 8, bottom: 8 },
            renderLineHighlight: "line",
            tabSize: 2,
            insertSpaces: true,
            folding: false,
            glyphMargin: false,
            lineDecorationsWidth: 0,
            overviewRulerLanes: 0,
            scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
          }}
        />
      </div>
    </div>
  )
}

function EditorPlaceholder() {
  return (
    <div className="flex-1 flex items-center justify-center bg-[#F8FAFC]">
      <div className="flex flex-col items-center gap-2">
        <div className="size-5 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-[#64748B]">Muharrir yuklanmoqda…</span>
      </div>
    </div>
  )
}
