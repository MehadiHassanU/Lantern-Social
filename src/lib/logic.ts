export interface CaseStudy {
  slug: string
  title: string
  client: string
  category: string
  featured: boolean
  year: number
  summary: string
  challenge: string
  approach: string
  results: string[]
  metrics: { reach: string; engagementLift: string; conversions: string }
  services: string[]
  illustration: string
}

export interface Tier {
  id: string
  name: string
  tagline: string
  monthly: number
  quarterlyPerMonth: number
  featured?: boolean
  features: string[]
  cta: string
}

export interface Testimonial {
  id: string
  quote: string
  name: string
  role: string
  metric: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface Service {
  id: string
  title: string
  number: string
  summary: string
  deliverables: string[]
}

export type BillingPeriod = 'monthly' | 'quarterly'

export function quarterlyPerMonth(monthly: number): number {
  return Math.round(monthly * 0.85)
}

export function billedQuarterly(monthly: number): number {
  return quarterlyPerMonth(monthly) * 3
}

export function priceForPeriod(monthly: number, period: BillingPeriod): number {
  return period === 'quarterly' ? quarterlyPerMonth(monthly) : monthly
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function formatUSD(amount: number): string {
  return usd.format(amount)
}

export function filterCases(
  items: CaseStudy[],
  category: string | null,
  featuredFirst: boolean,
): CaseStudy[] {
  const filtered = category ? items.filter((i) => i.category === category) : [...items]
  if (!featuredFirst) return filtered
  const featured = filtered.filter((i) => i.featured)
  const rest = filtered.filter((i) => !i.featured)
  return [...featured, ...rest]
}

export function countLabel(shown: number, total: number): string {
  return `Showing ${shown} of ${total}`
}

export const GOALS = [
  'Grow audience',
  'Drive sales',
  'Launch a product',
  "Fix what's broken",
] as const

export const BUDGETS = ['$1.5k–3k/mo', '$3k–6k/mo', '$6k+/mo', 'Not sure yet'] as const

export const CHANNELS = ['Instagram', 'TikTok', 'LinkedIn', 'YouTube'] as const

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

/** Returns a normalised URL (with https://) or null when invalid. Bare domains allowed. */
export function normaliseWebsite(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (/\s/.test(trimmed)) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const url = new URL(withScheme)
    if (!url.hostname.includes('.')) return null
    return url.toString()
  } catch {
    return null
  }
}

export interface ContactDraft {
  name: string
  email: string
  brand: string
  website: string
  goal: string
  budget: string
  channels: string[]
  message: string
  consent: boolean
  step: number
}

export const EMPTY_DRAFT: ContactDraft = {
  name: '',
  email: '',
  brand: '',
  website: '',
  goal: '',
  budget: '',
  channels: [],
  message: '',
  consent: false,
  step: 1,
}

/** Corrupt or partial stored JSON falls back to a safe draft — never throws. */
export function parseDraft(raw: string | null): ContactDraft {
  if (!raw) return { ...EMPTY_DRAFT }
  try {
    const parsed = JSON.parse(raw) as Partial<ContactDraft>
    if (typeof parsed !== 'object' || parsed === null) return { ...EMPTY_DRAFT }
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      brand: typeof parsed.brand === 'string' ? parsed.brand : '',
      website: typeof parsed.website === 'string' ? parsed.website : '',
      goal: typeof parsed.goal === 'string' ? parsed.goal : '',
      budget: typeof parsed.budget === 'string' ? parsed.budget : '',
      channels: Array.isArray(parsed.channels)
        ? parsed.channels.filter((c): c is string => typeof c === 'string')
        : [],
      message: typeof parsed.message === 'string' ? parsed.message.slice(0, 600) : '',
      consent: parsed.consent === true,
      step:
        typeof parsed.step === 'number' && parsed.step >= 1 && parsed.step <= 3
          ? Math.floor(parsed.step)
          : 1,
    }
  } catch {
    return { ...EMPTY_DRAFT }
  }
}

export function generateRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return `LS-${out}`
}
