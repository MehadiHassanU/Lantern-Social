import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { FAQS, PROCESS, SERVICES, STATS, TESTIMONIALS } from '../lib/data'
import { useInViewOnce, useTweenNumber } from '../lib/hooks'
import { Magnetic } from './Extras'

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EFD6AC" strokeWidth="3" aria-hidden="true" style={{ flex: 'none', marginTop: 3 }}>
      <path d="M4 12.5 9.5 18 20 6.5" />
    </svg>
  )
}

export function Hero({
  motionEnabled,
  onNavigate,
}: {
  motionEnabled: boolean
  onNavigate: (id: string) => void
}) {
  const artRef = useRef<HTMLDivElement | null>(null)
  const words = 'We turn attention into revenue.'.split(' ')

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const el = artRef.current
    if (!el || !motionEnabled) return
    const r = e.currentTarget.getBoundingClientRect()
    const dx = ((e.clientX - r.left) / r.width - 0.5) * 18
    const dy = ((e.clientY - r.top) / r.height - 0.5) * 12
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
  }

  return (
    <section className="relative overflow-hidden" onPointerMove={onPointerMove} aria-label="Introduction">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-16 pb-14 sm:px-6 lg:grid-cols-2 lg:pt-24">
        <div>
          <p className="eyebrow">Social, taken seriously</p>
          <h1 data-testid="hero-title" className="mt-5 text-5xl leading-[1.05] font-bold sm:text-6xl" style={{ fontFamily: 'Georgia, serif' }}>
            {words.map((w, i) => (
              <span key={`${w}-${i}`}>
                <span className="hero-word" style={{ animationDelay: `${i * 110}ms` }}>
                  {w}
                </span>
                {i < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed">
            Lantern Social is a fourteen-person studio for brands that want customers, not followers.
            Strategy, production, creators, paid, and community — run as one system, measured like it matters.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Magnetic enabled={motionEnabled}>
              <a
                href="#contact"
                data-testid="hero-cta-primary"
                className="btn-accent"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate('contact')
                }}
              >
                Book a fit call
              </a>
            </Magnetic>
            <a
              href="#work"
              data-testid="hero-cta-secondary"
              className="btn-ghost"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('work')
              }}
            >
              See the work
            </a>
          </div>
          <p className="mt-8 text-sm font-semibold tracking-wide">
            142+ brands grown <span style={{ color: '#c44900' }} aria-hidden="true">·</span> 38M organic reach
            last year <span style={{ color: '#c44900' }} aria-hidden="true">·</span> 91% renew
          </p>
        </div>
        <div ref={artRef} className="mx-auto w-full max-w-md transition-transform duration-300 ease-out lg:max-w-none">
          <img
            src="/assets/hero-mark.svg"
            alt="Lantern Social lantern illustration"
            className="w-full rounded-3xl"
            style={{ border: '1px solid var(--border)' }}
          />
        </div>
      </div>
      <img src="/assets/pattern-weave.svg" alt="" aria-hidden="true" className="h-16 w-full object-cover opacity-70" />
    </section>
  )
}

export function Marquee() {
  const phrase = 'FASHION — FOOD & BEVERAGE — FITNESS — TECH — BEAUTY — HOSPITALITY — '
  const copy = `${phrase.repeat(3)}${phrase.repeat(3)}`
  return (
    <div className="marquee overflow-hidden border-y py-4" style={{ borderColor: 'var(--border)' }} aria-label="Industries we serve: fashion, food and beverage, fitness, tech, beauty, hospitality">
      <div data-testid="marquee-track" className="marquee-track">
        <span className="pr-2 text-lg font-bold tracking-[0.2em] whitespace-nowrap">{copy}</span>
        <span className="pr-2 text-lg font-bold tracking-[0.2em] whitespace-nowrap" aria-hidden="true">{copy}</span>
      </div>
    </div>
  )
}

function Counter({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const { ref, inView } = useInViewOnce<HTMLDivElement>()
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const display = useTweenNumber(inView ? value : 0, 1300, inView && !reduced)
  return (
    <div ref={ref} className="text-center" aria-label={`${value}${suffix} ${label}`}>
      <p className="text-4xl font-bold sm:text-5xl" style={{ fontFamily: 'Georgia, serif' }} aria-hidden="true">
        {display}
        <span style={{ color: '#c44900' }}>{suffix}</span>
      </p>
      <p className="mt-2 text-sm font-semibold tracking-wide">{label}</p>
    </div>
  )
}

export function ServicesSection() {
  return (
    <section id="services" data-testid="services-section" className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="services-heading">
      <div data-reveal>
        <p className="eyebrow">What we do</p>
        <h2 id="services-heading" className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: 'Georgia, serif' }}>
          Everything your feed needs. Nothing it doesn’t.
        </h2>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => (
          <article key={s.id} data-testid={`service-card-${s.id}`} data-reveal className="card-dark work-card p-6">
            <p className="text-2xl font-bold" style={{ fontFamily: 'Georgia, serif' }} aria-hidden="true">
              {s.number}
            </p>
            <div aria-hidden="true" style={{ width: 40, height: 4, background: '#C44900', borderRadius: 2, marginTop: 6 }} />
            <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
            <p className="mt-2 leading-relaxed opacity-90">{s.summary}</p>
            <ul className="mt-4 space-y-2">
              {s.deliverables.map((d) => (
                <li key={d} className="flex gap-2 text-[0.95rem]">
                  <CheckIcon />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div data-reveal className="mt-16">
        <h3 className="text-3xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>How an engagement runs</h3>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((step, i) => (
            <li key={step.step} className="card-dark p-5">
              <p className="font-bold tracking-widest text-sm">
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')} </span>
                <span aria-hidden="true" style={{ color: '#C44900' }}>— </span>
                {step.step}
              </p>
              <p className="mt-2 leading-relaxed opacity-90">{step.summary}</p>
            </li>
          ))}
        </ol>
      </div>

      <div
        data-testid="stats-section"
        data-reveal
        className="mt-14 grid grid-cols-2 gap-8 rounded-3xl px-6 py-10 lg:grid-cols-4"
        style={{ background: '#04151F', color: '#EFD6AC', border: '1px solid var(--border)' }}
        aria-label="Lantern Social in numbers"
      >
        {STATS.map((s) => (
          <Counter key={s.label} value={s.value} suffix={s.suffix} label={s.label} />
        ))}
      </div>
    </section>
  )
}

export function Testimonials({ reducedMotion }: { reducedMotion: boolean }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hiddenTab, setHiddenTab] = useState(false)
  const count = TESTIMONIALS.length

  useEffect(() => {
    const onVis = () => setHiddenTab(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  useEffect(() => {
    if (reducedMotion || paused || hiddenTab) return
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), 6000)
    return () => window.clearInterval(t)
  }, [reducedMotion, paused, hiddenTab, count])

  const go = (n: number) => setIndex(((n % count) + count) % count)
  const current = TESTIMONIALS[index]

  return (
    <section id="testimonials" data-testid="testimonials-section" className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="testimonials-heading">
      <div data-reveal>
        <p className="eyebrow">Client words</p>
        <h2 id="testimonials-heading" className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: 'Georgia, serif' }}>
          Kept in their words.
        </h2>
      </div>

      <div
        data-reveal
        className="card-dark mt-10 p-6 sm:p-10"
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Client testimonials"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            go(index + 1)
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            go(index - 1)
          }
        }}
      >
        {current && (
          <figure key={current.id} data-testid={`testimonial-slide-${current.id}`} className="fade-up" aria-roledescription="slide" aria-label={`${index + 1} of ${count}`}>
            <blockquote className="text-2xl leading-snug font-medium sm:text-3xl" style={{ fontFamily: 'Georgia, serif' }}>
              “{current.quote}”
            </blockquote>
            <figcaption className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-bold">{current.name}</span>
              <span className="opacity-80">{current.role}</span>
              <span className="rounded-full px-3 py-1 text-sm font-bold" style={{ background: '#EFD6AC', color: '#04151F' }}>
                {current.metric}
              </span>
            </figcaption>
          </figure>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="testimonial-prev"
              aria-label="Previous testimonial"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border text-xl"
              style={{ borderColor: 'var(--border)', color: 'var(--card-text)', background: 'transparent', cursor: 'pointer' }}
              onClick={() => go(index - 1)}
            >
              ←
            </button>
            <button
              type="button"
              data-testid="testimonial-next"
              aria-label="Next testimonial"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border text-xl"
              style={{ borderColor: 'var(--border)', color: 'var(--card-text)', background: 'transparent', cursor: 'pointer' }}
              onClick={() => go(index + 1)}
            >
              →
            </button>
            <span data-testid="testimonial-index" aria-live="polite" className="ml-2 font-semibold tracking-widest">
              {index + 1} / {count}
            </span>
          </div>
          <div className="flex items-center gap-2" role="group" aria-label="Choose testimonial">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                data-testid={`testimonial-dot-${t.id}`}
                aria-label={`Show testimonial ${i + 1} from ${t.name}`}
                aria-current={i === index ? 'true' : undefined}
                className="rounded-full"
                style={{
                  width: i === index ? 34 : 14,
                  height: 14,
                  background: i === index ? '#C44900' : 'transparent',
                  border: '2px solid #EFD6AC',
                  cursor: 'pointer',
                  transition: 'width 0.25s ease',
                }}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null)
  return (
    <section id="faq" data-testid="faq-section" className="mx-auto max-w-4xl px-4 py-20 sm:px-6" aria-labelledby="faq-heading">
      <div data-reveal>
        <p className="eyebrow">Questions</p>
        <h2 id="faq-heading" className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: 'Georgia, serif' }}>
          Straight answers.
        </h2>
      </div>
      <div data-reveal className="mt-10 space-y-3">
        {FAQS.map((item) => {
          const open = openId === item.id
          return (
            <div key={item.id} data-testid={`faq-item-${item.id}`} className="card-dark overflow-hidden">
              <h3>
                <button
                  type="button"
                  id={`faq-btn-${item.id}`}
                  data-testid={`faq-button-${item.id}`}
                  aria-expanded={open}
                  aria-controls={`faq-panel-${item.id}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-lg font-bold"
                  style={{ background: 'none', border: 'none', color: 'var(--card-text)', cursor: 'pointer', font: 'inherit', minHeight: 48 }}
                  onClick={() => setOpenId(open ? null : item.id)}
                >
                  <span>{item.question}</span>
                  <span aria-hidden="true" className="text-2xl leading-none" style={{ transform: open ? 'rotate(45deg)' : 'none', transition: 'transform 0.25s ease', color: '#c44900' }}>
                    +
                  </span>
                </button>
              </h3>
              <div
                id={`faq-panel-${item.id}`}
                data-testid={`faq-panel-${item.id}`}
                role="region"
                aria-labelledby={`faq-btn-${item.id}`}
                className={`acc-panel${open ? ' open' : ''}`}
                hidden={!open}
              >
                <div>
                  <p className="px-5 pb-5 leading-relaxed opacity-90">{item.answer}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
