import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Magnetic } from './Extras'

export const NAV_SECTIONS = [
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
] as const

function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  )
}

export function Nav({
  active,
  theme,
  motionEnabled,
  onNavigate,
  onToggleTheme,
  onOpenPalette,
}: {
  active: string
  theme: 'dark' | 'light'
  motionEnabled: boolean
  onNavigate: (id: string) => void
  onToggleTheme: (e: MouseEvent<HTMLButtonElement>) => void
  onOpenPalette: () => void
}) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    onNavigate(id)
  }

  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{
        borderColor: 'var(--border)',
        background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div data-testid="site-nav" className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          className="flex items-center gap-2.5"
          style={{ background: 'none', border: 'none', color: 'var(--text)', cursor: 'pointer', font: 'inherit' }}
          onClick={() => go('top')}
          aria-label="Lantern Social — back to top"
        >
          <img src="/assets/lantern-mark.svg" alt="" width="34" height="34" aria-hidden="true" />
          <span className="text-xl font-bold tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>
            Lantern<span style={{ color: '#c44900' }}>&nbsp;Social</span>
          </span>
        </button>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              data-testid={`nav-link-${s.id}`}
              className="nav-link"
              aria-current={active === s.id ? 'true' : undefined}
              onClick={(e) => {
                e.preventDefault()
                go(s.id)
              }}
            >
              {s.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette (Control or Command K)"
            title="Ctrl/Cmd + K"
            className="hidden rounded-full border px-3 py-2 text-sm font-semibold sm:inline-flex"
            style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'transparent', cursor: 'pointer', minHeight: 44 }}
          >
            ⌘K
          </button>
          <button
            type="button"
            data-testid="theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'transparent', cursor: 'pointer', width: 44, height: 44 }}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <span className="hidden md:inline-block">
            <Magnetic enabled={motionEnabled}>
              <button type="button" className="btn-primary" onClick={() => go('contact')}>
                Book a fit call
              </button>
            </Magnetic>
          </span>
          <button
            type="button"
            ref={buttonRef}
            data-testid="mobile-menu-button"
            className="inline-flex items-center justify-center rounded-full border md:hidden"
            style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'transparent', cursor: 'pointer', width: 44, height: 44 }}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          data-testid="mobile-menu"
          className="border-t px-4 pt-2 pb-5 md:hidden"
          style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {NAV_SECTIONS.map((s, i) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                data-testid={`mobile-nav-link-${s.id}`}
                className="fade-up border-b py-3.5 text-lg font-semibold"
                style={{
                  color: 'var(--text)',
                  textDecoration: 'none',
                  borderColor: 'var(--border)',
                  animationDelay: `${i * 60}ms`,
                }}
                aria-current={active === s.id ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  go(s.id)
                }}
              >
                {s.label}
              </a>
            ))}
            <button type="button" className="btn-primary mt-4 self-start" onClick={() => go('contact')}>
              Book a fit call
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
