import caseStudiesRaw from '../data/case-studies.json'
import faqRaw from '../data/faq.json'
import pricingRaw from '../data/pricing.json'
import servicesRaw from '../data/services.json'
import testimonialsRaw from '../data/testimonials.json'
import type { CaseStudy, FaqItem, Service, Testimonial, Tier } from './logic'

export const CATEGORIES: { id: string; label: string }[] = (
  Object.entries(caseStudiesRaw.categoryLabels) as [string, string][]
).map(([id, label]) => ({ id, label }))

export const CASES: CaseStudy[] = caseStudiesRaw.items as CaseStudy[]
export const TIERS: Tier[] = pricingRaw.tiers as Tier[]
export const PRICING_NOTE: string = pricingRaw.billingNote
export const TESTIMONIALS: Testimonial[] = testimonialsRaw.items as Testimonial[]
export const FAQS: FaqItem[] = faqRaw.items as FaqItem[]
export const SERVICES: Service[] = servicesRaw.items as Service[]
export const PROCESS: { step: string; summary: string }[] = servicesRaw.process
export const STATS: { value: number; suffix: string; label: string }[] = servicesRaw.stats
