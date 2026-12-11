import { useState } from 'react'
import { PRICING_NOTE, TIERS } from '../lib/data'
import { usePrefersReducedMotion, useTweenNumber } from '../lib/hooks'
import {
  billedQuarterly,
  formatUSD,
  priceForPeriod,
  type BillingPeriod,
  type Tier,
} from '../lib/logic'

function AnimatedPrice({ value }: { value: number }) {
  const reduced = usePrefersReducedMotion()
  const display = useTweenNumber(value, 450, !reduced)
  return <>{formatUSD(display)}</>
}

function TierCard({ tier, period }: { tier: Tier; period: BillingPeriod }) {
  const price = priceForPeriod(tier.monthly, period)
  const isQuarterly = period === 'quarterly'
  return (
    <article
      data-testid={`price-${tier.id}`}
      className="card-dark relative flex flex-col p-6 sm:p-7"
      style={
        tier.featured
          ? { border: '3px solid #C44900', background: '#04151F', color: '#EFD6AC' }
          : undefined
      }
    >
      {tier.featured && (
        <span
          className="absolute -top-3.5 left-6 rounded-full px-3.5 py-1 text-xs font-extrabold tracking-[0.14em]"
          style={{ background: '#EFD6AC', color: '#04151F', border: '2px solid #C44900' }}
        >
          MOST CHOSEN
        </span>
      )}
      <h3 className="text-2xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>{tier.name}</h3>
      <p className="mt-1.5 leading-relaxed opacity-88">{tier.tagline}</p>
      <p className="mt-5 flex items-baseline gap-1.5">
        <span data-testid={`price-value-${tier.id}`} className="text-5xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>
          <AnimatedPrice value={price} />
        </span>
        <span className="font-semibold opacity-80">/mo</span>
      </p>
      <p data-testid={`price-note-${tier.id}`} className="mt-1.5 min-h-6 text-sm font-semibold opacity-85">
        {isQuarterly
          ? `${formatUSD(billedQuarterly(tier.monthly))} billed quarterly`
          : 'per month, billed monthly'}
      </p>
      <ul className="mt-5 flex-1 space-y-2.5">
        {tier.features.map((f) => (
          <li key={f} className="flex gap-2.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" style={{ flex: 'none', marginTop: 3, color: '#EFD6AC' }}>
              <path d="M4 12.5 9.5 18 20 6.5" />
            </svg>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <a
        href="#contact"
        className="btn-primary mt-7 w-full"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
          history.pushState(null, '', '/#contact')
        }}
      >
        {tier.cta} →
      </a>
    </article>
  )
}

export function Pricing() {
  const [period, setPeriod] = useState<BillingPeriod>('monthly')
  const btn = (active: boolean) => ({
    minHeight: 44,
    cursor: 'pointer' as const,
    border: '2px solid',
    font: 'inherit',
    fontWeight: 700 as const,
    borderRadius: 999,
    padding: '0.6rem 1.3rem',
    borderColor: active ? '#C44900' : 'var(--border)',
    background: active ? 'var(--text)' : 'transparent',
    color: active ? 'var(--bg)' : 'var(--text)',
    transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease, color 0.2s ease',
    transform: active ? 'scale(1.04)' : 'scale(1)',
  })
  return (
    <section id="pricing" data-testid="pricing-section" className="mx-auto max-w-6xl px-4 py-20 sm:px-6" aria-labelledby="pricing-heading">
      <div data-reveal className="text-center">
        <p className="eyebrow justify-center">Pricing</p>
        <h2 id="pricing-heading" className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: 'Georgia, serif' }}>
          Simple plans. Honest math.
        </h2>
        <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-2.5" role="group" aria-label="Billing period">
          <button
            type="button"
            data-testid="billing-toggle-monthly"
            aria-pressed={period === 'monthly'}
            style={btn(period === 'monthly')}
            onClick={() => setPeriod('monthly')}
          >
            Monthly
          </button>
          <button
            type="button"
            data-testid="billing-toggle-quarterly"
            aria-pressed={period === 'quarterly'}
            style={btn(period === 'quarterly')}
            onClick={() => setPeriod('quarterly')}
          >
            Quarterly — save 15%
          </button>
        </div>
        <p className="mx-auto mt-4 max-w-xl font-medium">{PRICING_NOTE}</p>
      </div>
      <div data-reveal className="mt-12 grid gap-6 md:grid-cols-3">
        {TIERS.map((tier) => (
          <TierCard key={tier.id} tier={tier} period={period} />
        ))}
      </div>
    </section>
  )
}
