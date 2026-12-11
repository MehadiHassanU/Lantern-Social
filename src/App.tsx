import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Contact } from './components/Contact'
import { CommandPalette, CustomCursor, type PaletteItem } from './components/Extras'
import { Footer } from './components/Footer'
import { Nav, NAV_SECTIONS } from './components/Nav'
import { Pricing } from './components/Pricing'
import { FaqSection, Hero, Marquee, ServicesSection, Testimonials } from './components/Sections'
import { Work } from './components/Work'
import { CASES } from './lib/data'
import { useFinePointer, usePrefersReducedMotion, useReveal } from './lib/hooks'

type RouteParse = { kind: 'home' } | { kind: 'case'; slug: string } | { kind: '404' }

function parseRoutePath(pathname: string): RouteParse {
  if (pathname === '/' || pathname === '') return { kind: 'home' }
  const match = /^\/work\/([^/]+)\/?$/.exec(pathname)
  if (match) {
    const slug = match[1] as string
    return CASES.some((c) => c.slug === slug) ? { kind: 'case', slug } : { kind: '404' }
  }
  return { kind: '404' }
}

interface WipeState {
  x: number
  y: number
  bg: string
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion()
  const finePointer = useFinePointer()
  const motionEnabled = !reducedMotion && finePointer

  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )
  const [notFound, setNotFound] = useState<boolean>(() => parseRoutePath(window.location.pathname).kind === '404')
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() => {
    const route = parseRoutePath(window.location.pathname)
    return route.kind === 'case' ? route.slug : null
  })
  const [activeSection, setActiveSection] = useState('')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [wipe, setWipe] = useState<WipeState | null>(null)

  const savedScrollRef = useRef<number | null>(null)
  const wipeRef = useRef<HTMLDivElement | null>(null)

  useReveal(notFound)

  /* theme wipe overlay animation */
  useEffect(() => {
    if (!wipe || !wipeRef.current) return
    const el = wipeRef.current
    const anim = el.animate(
      [
        { clipPath: `circle(150% at ${wipe.x}px ${wipe.y}px)` },
        { clipPath: `circle(0% at ${wipe.x}px ${wipe.y}px)` },
      ],
      { duration: 600, easing: 'ease-in-out', fill: 'forwards' },
    )
    const done = window.setTimeout(() => setWipe(null), 650)
    anim.finished
      .then(() => window.clearTimeout(done))
      .catch(() => undefined)
      .finally(() => setWipe(null))
    return () => window.clearTimeout(done)
  }, [wipe])

  /* scrollspy */
  useEffect(() => {
    if (notFound || !('IntersectionObserver' in window)) return
    const ids = NAV_SECTIONS.map((s) => s.id)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        }
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [notFound])

  /* body scroll lock while a case is open */
  useEffect(() => {
    if (!selectedSlug) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [selectedSlug])

  const navigate = useCallback(
    (id: string) => {
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth'
      if (id === 'top') {
        setNotFound(false)
        window.history.pushState(null, '', '/')
        window.scrollTo({ top: 0, behavior })
        setActiveSection('')
        return
      }
      const scrollNow = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior, block: 'start' })
      }
      if (notFound) {
        setNotFound(false)
        window.history.pushState(null, '', `/#${id}`)
        window.setTimeout(scrollNow, 60)
      } else {
        window.history.pushState(null, '', `/#${id}`)
        scrollNow()
      }
    },
    [notFound, reducedMotion],
  )

  const openCase = useCallback((slug: string) => {
    if (window.location.pathname !== `/work/${slug}`) {
      savedScrollRef.current = window.scrollY
      window.history.pushState({ case: slug }, '', `/work/${slug}`)
    }
    setSelectedSlug(slug)
  }, [])

  const closeCase = useCallback(() => {
    if (window.location.pathname.startsWith('/work/')) {
      const state = window.history.state as { case?: string } | null
      if (state?.case) {
        window.history.back()
        return
      }
      window.history.replaceState(null, '', '/')
      setSelectedSlug(null)
      window.setTimeout(() => {
        document.getElementById('work')?.scrollIntoView({ block: 'start' })
      }, 30)
      return
    }
    setSelectedSlug(null)
  }, [])

  /* browser back/forward across case routes */
  useEffect(() => {
    const onPop = () => {
      const route = parseRoutePath(window.location.pathname)
      if (route.kind === 'case') {
        setSelectedSlug(route.slug)
        setNotFound(false)
      } else if (route.kind === 'home') {
        setSelectedSlug(null)
        setNotFound(false)
        const y = savedScrollRef.current
        if (y !== null) {
          savedScrollRef.current = null
          window.requestAnimationFrame(() => window.scrollTo(0, y))
        }
      } else {
        setSelectedSlug(null)
        setNotFound(true)
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  /* Ctrl/Cmd+K command palette (never steals the shortcut inside form fields) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      e.preventDefault()
      setPaletteOpen((v) => !v)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggleTheme = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const next: 'dark' | 'light' = theme === 'dark' ? 'light' : 'dark'
      if (!reducedMotion && finePointer) {
        setWipe({ x: e.clientX, y: e.clientY, bg: theme === 'dark' ? '#04151F' : '#EFD6AC' })
      }
      document.documentElement.dataset.theme = next
      try {
        window.localStorage.setItem('lantern-theme-v1', next)
      } catch {
        /* ignore */
      }
      setTheme(next)
    },
    [theme, reducedMotion, finePointer],
  )

  const paletteItems = useMemo<PaletteItem[]>(() => {
    const sections: PaletteItem[] = NAV_SECTIONS.map((s) => ({
      id: `go-${s.id}`,
      label: `Go to ${s.label}`,
      hint: 'Section',
    }))
    const cases: PaletteItem[] = CASES.map((c) => ({
      id: `case-${c.slug}`,
      label: `Open case: ${c.title}`,
      hint: c.client,
    }))
    return [...sections, ...cases, { id: 'action-theme', label: 'Toggle colour theme', hint: 'Action' }]
  }, [])

  const onPaletteSelect = useCallback(
    (id: string) => {
      if (id.startsWith('go-')) {
        navigate(id.slice(3))
      } else if (id.startsWith('case-')) {
        const slug = id.slice(5)
        window.setTimeout(() => openCase(slug), 60)
      } else if (id === 'action-theme') {
        const next: 'dark' | 'light' = theme === 'dark' ? 'light' : 'dark'
        document.documentElement.dataset.theme = next
        try {
          window.localStorage.setItem('lantern-theme-v1', next)
        } catch {
          /* ignore */
        }
        setTheme(next)
      }
    },
    [navigate, openCase, theme],
  )

  return (
    <div data-testid="app-shell">
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault()
          const main = document.getElementById('main-content')
          main?.scrollIntoView()
          main?.focus()
        }}
      >
        Skip to content
      </a>
      <Nav
        active={activeSection}
        theme={theme}
        motionEnabled={motionEnabled}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      />
      <CustomCursor enabled={motionEnabled} />
      {wipe && (
        <div
          ref={wipeRef}
          data-testid="theme-wipe-overlay"
          aria-hidden="true"
          className="theme-wipe"
          style={{ background: wipe.bg }}
        />
      )}
      <CommandPalette
        open={paletteOpen}
        items={paletteItems}
        onClose={() => setPaletteOpen(false)}
        onSelect={onPaletteSelect}
      />

      {notFound ? (
        <main id="main-content" tabIndex={-1}>
          <section data-testid="not-found" className="mx-auto max-w-3xl px-4 py-28 text-center sm:px-6">
            <p className="eyebrow justify-center">404</p>
            <h1 className="mt-4 text-5xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>
              That page wandered off.
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed">
              The link you followed doesn’t lead anywhere on this site — but the good stuff is one click away.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn-primary" onClick={() => navigate('top')}>
                Back to home
              </button>
              <button type="button" className="btn-ghost" onClick={() => navigate('work')}>
                See the work
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main id="main-content" tabIndex={-1}>
          <Hero motionEnabled={motionEnabled} onNavigate={navigate} />
          <Marquee />
          <ServicesSection />
          <Work selectedSlug={selectedSlug} onOpenCase={openCase} onCloseCase={closeCase} />
          <Pricing />
          <Testimonials reducedMotion={reducedMotion} />
          <FaqSection />
          <Contact />
        </main>
      )}
      <Footer onNavigate={navigate} />
    </div>
  )
}
