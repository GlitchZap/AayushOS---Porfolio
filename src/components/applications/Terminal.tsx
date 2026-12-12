import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { complete, formatDate, runCommand, type Line } from '../../lib/terminal'
import { useOpenApp } from '../../os/windows'
import { navigate } from '../../hooks/useSystem'

type Entry = { kind: 'in'; text: string } | { kind: 'out'; line: Line }

const toneClass: Record<NonNullable<Line['tone']>, string> = {
  default: 'text-[#d8dde6]',
  muted: 'text-[#8b94a5]',
  accent: 'text-[#7cb3ff]',
  error: 'text-[#ff8a80]',
  success: 'text-[#7ee2a8]',
  heading: 'font-semibold text-white',
}

function Prompt() {
  return (
    <span className="shrink-0 select-none">
      <span className="text-[#7ee2a8]">aayush@portfolio</span> <span className="text-[#7cb3ff]">~</span> <span className="text-[#d8dde6]">%</span>{' '}
    </span>
  )
}

export default function Terminal() {
  const openApp = useOpenApp()
  const [entries, setEntries] = useState<Entry[]>(() => [
    { kind: 'out', line: { text: `Last login: ${formatDate(new Date())} on ttys001`, tone: 'muted' } },
    { kind: 'out', line: { text: 'Welcome to Aayush OS. Type help to see what you can run.' } },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [entries])
  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  const submit = () => {
    const text = input
    const r = runCommand(text)
    setInput('')
    setCursor(null)
    if (text.trim()) setHistory((h) => (h[h.length - 1] === text.trim() ? h : [...h, text.trim()]))
    if (r.action?.type === 'clear') return setEntries([])
    setEntries((e) => [...e, { kind: 'in', text }, ...r.lines.map<Entry>((line) => ({ kind: 'out', line }))])
    if (r.action?.type === 'open') openApp(r.action.app, r.action.payload)
    if (r.action?.type === 'route') navigate(r.action.path)
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') return submit()
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (!history.length) return
      const next = e.key === 'ArrowUp' ? (cursor === null ? history.length - 1 : Math.max(0, cursor - 1)) : cursor === null ? null : cursor + 1
      if (next === null || next >= history.length) {
        setCursor(null)
        setInput('')
      } else {
        setCursor(next)
        setInput(history[next])
      }
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const c = complete(input)
      if (c.value !== input) setInput(c.value)
      else if (c.options.length > 1) setEntries((x) => [...x, { kind: 'in', text: input }, { kind: 'out', line: { text: c.options.join('   '), tone: 'muted' } }])
      return
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      setEntries([])
      return
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
      e.preventDefault()
      setEntries((x) => [...x, { kind: 'in', text: `${input}^C` }])
      setInput('')
    }
  }

  return (
    <div
      className="scroll-area h-full bg-[#0c0f14]/95 p-3 font-mono text-[13px] leading-[1.55] text-[#d8dde6]"
      onPointerUp={() => !window.getSelection()?.toString() && inputRef.current?.focus({ preventScroll: true })}
    >
      <div role="log" aria-live="polite" aria-label="Terminal output">
        {entries.map((e, i) =>
          e.kind === 'in' ? (
            <div key={i} className="flex flex-wrap break-all whitespace-pre-wrap">
              <Prompt />
              <span>{e.text}</span>
            </div>
          ) : (
            <div key={i} className={`break-words whitespace-pre-wrap ${toneClass[e.line.tone ?? 'default']}`}>
              {e.line.text || ' '}
            </div>
          ),
        )}
      </div>
      <div ref={endRef} className="flex items-center">
        <Prompt />
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          aria-label="Terminal command"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          className="min-w-0 flex-1 bg-transparent text-[#f2f4f8] caret-[#7ee2a8] outline-none"
        />
      </div>
    </div>
  )
}
