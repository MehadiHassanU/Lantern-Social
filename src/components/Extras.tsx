import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export function Magnetic({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  if (!enabled) return <>{children}</>
  return (
    <span
      ref={ref}
      style={{ display: 'inline-block', transition: 'transform 0.25s ease' }}
      onMouseMove={(e) => {
        const el = ref.current
        if (!el) return
        const r = el.getBoundingClientRect()
        const dx = Math.max(-6, Math.min(6, (e.clientX - (r.left + r.width / 2)) * 0.18))
        const dy = Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * 0.18))
        el.style.transform = `translate(${dx}px, ${dy}px)`
      }}
      onMouseLeave={() => {
        if (ref.current) ref.current.style.transform = ''
      }}
    >
      {children}
    </span>
  )
}

export function CustomCursor({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const pos = useRef({ x: -100, y: -100 })
  const target = useRef({ x: -100, y: -100 })
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let raf = 0
    const onMove = (e: MouseEvent) => {
      target.current = { x: e.clientX, y: e.clientY }
      const t = e.target as HTMLElement | null
      setActive(Boolean(t?.closest('a, button, input, textarea, select, label, [role="button"]')))
    }
    const loop = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.22
      pos.current.y += (target.current.y - pos.current.y) * 0.22
      if (ref.current) {
        ref.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%)`
      }
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div
      ref={ref}
      data-testid="custom-cursor"
      aria-hidden="true"
      className={`custom-cursor-ring${active ? ' is-active' : ''}`}
    />
  )
}

export interface PaletteItem {
  id: string
  label: string
  hint: string
}

function fuzzyScore(query: string, label: string): number {
  const q = query.toLowerCase()
  const l = label.toLowerCase()
  if (!q) return 1
  if (l.includes(q)) return 3
  let qi = 0
  for (const ch of l) {
    if (ch === q[qi]) qi += 1
    if (qi === q.length) return 2
  }
  return 0
}

export function CommandPalette({
  open,
  items,
  onClose,
  onSelect,
}: {
  open: boolean
  items: PaletteItem[]
  onClose: () => void
  onSelect: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const restoreRef = useRef<Element | null>(null)

  const filtered = useMemo(() => {
    return items
      .map((item) => ({ item, score: fuzzyScore(query, `${item.label} ${item.hint}`) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item)
  }, [items, query])

  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement
    setQuery('')
    setActiveIdx(0)
    const t = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => {
      window.clearTimeout(t)
      if (restoreRef.current instanceof HTMLElement) restoreRef.current.focus()
    }
  }, [open])

  useEffect(() => setActiveIdx(0), [query])

  if (!open) return null

  const choose = (id: string) => {
    onSelect(id)
    onClose()
  }

  return (
    <div
      data-testid="command-palette"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="scrim fixed inset-0 z-[95] flex items-start justify-center px-4 pt-24"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="card-dark w-full max-w-xl p-3 shadow-2xl">
        <input
          ref={inputRef}
          data-testid="command-input"
          type="text"
          value={query}
          aria-label="Search commands, sections and case studies"
          placeholder="Type to search sections, cases, actions…"
          className="w-full rounded-xl px-4 py-3 text-base outline-none"
          style={{ background: 'transparent', color: 'var(--card-text)', border: '1.5px solid var(--border)' }}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              onClose()
            } else if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActiveIdx((i) => Math.min(filtered.length - 1, i + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveIdx((i) => Math.max(0, i - 1))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              const pick = filtered[activeIdx]
              if (pick) choose(pick.id)
            } else if (e.key === 'Tab') {
              e.preventDefault()
            }
          }}
        />
        <ul role="listbox" aria-label="Commands" className="mt-2 max-h-72 overflow-y-auto">
          {filtered.length === 0 ? (
            <li className="px-4 py-3 opacity-80">No matches — try “work” or “pricing”.</li>
          ) : (
            filtered.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  data-testid={`command-item-${item.id}`}
                  role="option"
                  aria-selected={i === activeIdx}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left"
                  style={{
                    background: i === activeIdx ? 'rgba(196,73,0,0.25)' : 'transparent',
                    color: 'var(--card-text)',
                    cursor: 'pointer',
                    border: 'none',
                    font: 'inherit',
                  }}
                  onMouseEnter={() => setActiveIdx(i)}
                  onClick={() => choose(item.id)}
                >
                  <span>{item.label}</span>
                  <span className="text-xs uppercase tracking-widest opacity-70">{item.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
