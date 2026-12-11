import { describe, expect, it } from 'vitest'
import {
  billedQuarterly,
  countLabel,
  filterCases,
  formatUSD,
  isValidEmail,
  normaliseWebsite,
  parseDraft,
  priceForPeriod,
  quarterlyPerMonth,
  type CaseStudy,
} from './logic'

const mk = (slug: string, category: string, featured: boolean): CaseStudy => ({
  slug,
  title: slug,
  client: slug,
  category,
  featured,
  year: 2026,
  summary: '',
  challenge: '',
  approach: '',
  results: [],
  metrics: { reach: '', engagementLift: '', conversions: '' },
  services: [],
  illustration: '',
})

const ITEMS = [
  mk('a', 'fashion', false),
  mk('b', 'tech', true),
  mk('c', 'fashion', true),
  mk('d', 'tech', false),
]

describe('pricing math', () => {
  it('quarterly per-month is round(monthly * 0.85)', () => {
    expect(quarterlyPerMonth(1450)).toBe(1233)
    expect(quarterlyPerMonth(2900)).toBe(2465)
    expect(quarterlyPerMonth(5400)).toBe(4590)
  })

  it('billed quarterly is rounded per-month times three', () => {
    expect(billedQuarterly(1450)).toBe(3699)
    expect(billedQuarterly(2900)).toBe(7395)
    expect(billedQuarterly(5400)).toBe(13770)
  })

  it('priceForPeriod picks the right value', () => {
    expect(priceForPeriod(2900, 'monthly')).toBe(2900)
    expect(priceForPeriod(2900, 'quarterly')).toBe(2465)
  })

  it('formats USD with no decimals', () => {
    expect(formatUSD(1233)).toBe('$1,233')
    expect(formatUSD(13770)).toBe('$13,770')
  })
})

describe('work filtering', () => {
  it('filters by category', () => {
    expect(filterCases(ITEMS, 'fashion', false).map((i) => i.slug)).toEqual(['a', 'c'])
    expect(filterCases(ITEMS, 'tech', false).map((i) => i.slug)).toEqual(['b', 'd'])
    expect(filterCases(ITEMS, null, false)).toHaveLength(4)
  })

  it('featured-first is stable within groups', () => {
    expect(filterCases(ITEMS, null, true).map((i) => i.slug)).toEqual(['b', 'c', 'a', 'd'])
    expect(filterCases(ITEMS, 'fashion', true).map((i) => i.slug)).toEqual(['c', 'a'])
  })

  it('unknown category yields empty', () => {
    expect(filterCases(ITEMS, 'nope', true)).toEqual([])
  })

  it('count label matches spec wording', () => {
    expect(countLabel(3, 9)).toBe('Showing 3 of 9')
    expect(countLabel(0, 9)).toBe('Showing 0 of 9')
  })
})

describe('validation', () => {
  it('email requires a dotted domain and no spaces', () => {
    expect(isValidEmail('maya@atelier.com')).toBe(true)
    expect(isValidEmail('a@b')).toBe(false)
    expect(isValidEmail('a b@c.com')).toBe(false)
    expect(isValidEmail('')).toBe(false)
    expect(isValidEmail('plain')).toBe(false)
  })

  it('website normalises bare domains and rejects junk', () => {
    expect(normaliseWebsite('example.com')).toBe('https://example.com/')
    expect(normaliseWebsite('https://x.co/path')).toBe('https://x.co/path')
    expect(normaliseWebsite('not a url')).toBeNull()
    expect(normaliseWebsite('localhost')).toBeNull()
    expect(normaliseWebsite('')).toBe('')
  })
})

describe('draft parsing is corrupt-safe', () => {
  it('bad JSON falls back to empty draft', () => {
    const draft = parseDraft('{bad json')
    expect(draft.name).toBe('')
    expect(draft.step).toBe(1)
  })

  it('null falls back to empty draft', () => {
    expect(parseDraft(null).email).toBe('')
  })

  it('partial shape fills defaults and clamps step/message', () => {
    const draft = parseDraft(JSON.stringify({ name: 'Ada', step: 99, message: 'x'.repeat(700) }))
    expect(draft.name).toBe('Ada')
    expect(draft.email).toBe('')
    expect(draft.step).toBe(1)
    expect(draft.message).toHaveLength(600)
  })

  it('valid draft round-trips', () => {
    const draft = parseDraft(
      JSON.stringify({ name: 'Ada', email: 'a@b.co', step: 2, channels: ['TikTok', 3] }),
    )
    expect(draft.step).toBe(2)
    expect(draft.channels).toEqual(['TikTok'])
  })
})
