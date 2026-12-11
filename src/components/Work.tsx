import { useEffect, useRef, useState } from 'react'
import { CASES, CATEGORIES } from '../lib/data'
import { countLabel, filterCases, type CaseStudy } from '../lib/logic'

function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id
}

function CaseModal({ item, onClose }: { item: CaseStudy; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const root = dialogRef.current
      if (!root) return
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement)
      if (focusables.length === 0) return
      const first = focusables[0] as HTMLElement
      const last = focusables[focusables.length - 1] as HTMLElement
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      previouslyFocused?.focus?.()
      const card = document.querySelector<HTMLElement>(`[data-testid="work-card-${item.slug}"]`)
      card?.focus()
    }
  }, [item.slug, onClose])

  return (
    <div
      className="scrim fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-modal-title"
        className="card-dark modal-in max-h-[92vh] w-full max-w-3xl overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 p-5 sm:p-7">
          <div>
            <p className="text-sm font-bold tracking-[0.18em] uppercase opacity-80">
              {categoryLabel(item.category)} · {item.year}
            </p>
            <h2 id="case-modal-title" data-testid="case-modal-title" className="mt-2 text-3xl font-bold sm:text-4xl" style={{ fontFamily: 'Georgia, serif' }}>
              {item.title}
            </h2>
            <p className="mt-1 font-semibold opacity-85">{item.client}</p>
          </div>
          <button
            type="button"
            ref={closeRef}
            data-testid="case-modal-close"
            aria-label="Close case study"
            className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-full border text-xl"
            style={{ borderColor: 'var(--border)', color: 'var(--card-text)', background: 'transparent', cursor: 'pointer' }}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <img
          src={`/assets/${item.illustration}`}
          alt={`${item.client} ${categoryLabel(item.category)} illustration`}
          className="w-full"
        />
        <div className="space-y-6 p-5 sm:p-7">
          <p className="text-lg leading-relaxed">{item.summary}</p>
          <div>
            <h3 className="text-xl font-bold">The challenge</h3>
            <p className="mt-2 leading-relaxed opacity-90">{item.challenge}</p>
          </div>
          <div>
            <h3 className="text-xl font-bold">What we did</h3>
            <p className="mt-2 leading-relaxed opacity-90">{item.approach}</p>
          </div>
          <div>
            <h3 className="text-xl font-bold">Results</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
              {item.results.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-center">
            {[
              ['Reach', item.metrics.reach],
              ['Engagement lift', item.metrics.engagementLift],
              ['Conversions', item.metrics.conversions],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border px-2 py-4" style={{ borderColor: 'var(--border)' }}>
                <dt className="text-xs font-bold tracking-widest uppercase opacity-75">{label}</dt>
                <dd className="mt-1 text-xl font-bold sm:text-2xl" style={{ fontFamily: 'Georgia, serif' }}>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm">
            <span className="font-bold">Services: </span>
            {item.services.join(' · ')}
          </p>
        </div>
      </div>
    </div>
  )
}

export function Work({
  selectedSlug,
  onOpenCase,
  onCloseCase,
}: {
  selectedSlug: string | null
  onOpenCase: (slug: string) => void
  onCloseCase: () => void
}) {
  const [category, setCategory] = useState<string | null>(null)
  const [featuredFirst, setFeaturedFirst] = useState(false)
  const visible = filterCases(CASES, category, featuredFirst)
  const selected = selectedSlug ? CASES.find((c) => c.slug === selectedSlug) ?? null : null

  const reset = () => {
    setCategory(null)
    setFeaturedFirst(false)
  }

  return (
    <section id="work" data-testid="work-section" className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="work-heading">
      <div data-reveal>
        <p className="eyebrow">Selected work</p>
        <h2 id="work-heading" className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: 'Georgia, serif' }}>
          Receipts, not promises.
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">
          Nine recent engagements. Filter by category, sort by featured, open any card for the full story —
          challenge, approach, results.
        </p>
      </div>

      <div data-reveal className="mt-9 flex flex-wrap items-center gap-2.5" role="group" aria-label="Filter case studies by category">
        <button
          type="button"
          data-testid="work-filter-all"
          aria-pressed={category === null}
          className="rounded-full px-5 text-base font-bold"
          style={{
            minHeight: 44,
            cursor: 'pointer',
            border: '2px solid',
            borderColor: category === null ? '#C44900' : 'var(--border)',
            background: category === null ? 'var(--text)' : 'transparent',
            color: category === null ? 'var(--bg)' : 'var(--text)',
          }}
          onClick={() => setCategory(null)}
        >
          All work
        </button>
        {CATEGORIES.map((c) => {
          const active = category === c.id
          return (
            <button
              key={c.id}
              type="button"
              data-testid={`work-filter-${c.id}`}
              aria-pressed={active}
              className="rounded-full px-5 text-base font-bold"
              style={{
                minHeight: 44,
                cursor: 'pointer',
                border: '2px solid',
                borderColor: active ? '#C44900' : 'var(--border)',
                background: active ? 'var(--text)' : 'transparent',
                color: active ? 'var(--bg)' : 'var(--text)',
              }}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          )
        })}
        <button
          type="button"
          data-testid="work-sort-featured"
          aria-pressed={featuredFirst}
          className="rounded-full px-5 text-base font-bold"
          style={{
            minHeight: 44,
            cursor: 'pointer',
            border: '2px dashed #C44900',
            background: featuredFirst ? '#432534' : 'transparent',
            color: featuredFirst ? '#EFD6AC' : 'var(--text)',
          }}
          onClick={() => setFeaturedFirst((v) => !v)}
        >
          ★ Featured first
        </button>
        <span data-testid="work-count" aria-live="polite" className="ml-1 font-semibold">
          {countLabel(visible.length, CASES.length)}
        </span>
      </div>

      {visible.length === 0 ? (
        <div data-testid="work-empty" role="status" className="card-dark mt-8 p-10 text-center" data-reveal="">
          <p className="text-xl font-bold">Nothing matches that filter yet.</p>
          <p className="mt-2 opacity-85">Try a different category — or reset to see all nine engagements.</p>
          <button type="button" data-testid="work-reset-filters" className="btn-primary mt-6" onClick={reset}>
            Reset filters
          </button>
        </div>
      ) : (
        <div data-testid="work-grid" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <button
              key={item.slug}
              type="button"
              data-testid={`work-card-${item.slug}`}
              onClick={() => onOpenCase(item.slug)}
              aria-haspopup="dialog"
              className="card-dark work-card card-in group overflow-hidden text-left"
              style={{ cursor: 'pointer', font: 'inherit', padding: 0, width: '100%' }}
            >
              <img
                src={`/assets/${item.illustration}`}
                alt={`${item.client} ${categoryLabel(item.category)} illustration`}
                className="h-44 w-full object-cover"
                loading="lazy"
              />
              <span className="block p-5">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold tracking-[0.16em] uppercase opacity-80">
                    {categoryLabel(item.category)} · {item.year}
                  </span>
                  {item.featured && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-extrabold tracking-wide"
                      style={{ background: '#EFD6AC', color: '#04151F', borderLeft: '4px solid #C44900' }}
                    >
                      FEATURED
                    </span>
                  )}
                </span>
                <span className="mt-2 block text-xl leading-snug font-bold" style={{ fontFamily: 'Georgia, serif' }}>
                  {item.title}
                </span>
                <span className="mt-1 block font-semibold opacity-85">{item.client}</span>
                <span className="mt-2 block leading-relaxed opacity-90">{item.summary}</span>
                <span className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <span>
                    <span className="block text-lg font-bold">{item.metrics.reach}</span>
                    <span className="block text-[0.68rem] font-bold tracking-widest uppercase opacity-75">Reach</span>
                  </span>
                  <span>
                    <span className="block text-lg font-bold">{item.metrics.engagementLift}</span>
                    <span className="block text-[0.68rem] font-bold tracking-widest uppercase opacity-75">Engagement</span>
                  </span>
                  <span>
                    <span className="block text-lg font-bold">{item.metrics.conversions}</span>
                    <span className="block text-[0.68rem] font-bold tracking-widest uppercase opacity-75">Results</span>
                  </span>
                </span>
                <span className="mt-4 block font-bold" style={{ color: '#EFD6AC' }}>
                  Read the case <span aria-hidden="true">→</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div data-testid="case-modal">
          <CaseModal item={selected} onClose={onCloseCase} />
        </div>
      )}
    </section>
  )
}
