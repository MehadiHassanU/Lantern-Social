import { useEffect, useRef, useState } from 'react'
import {
  BUDGETS,
  CHANNELS,
  EMPTY_DRAFT,
  GOALS,
  generateRef,
  isValidEmail,
  normaliseWebsite,
  parseDraft,
  type ContactDraft,
} from '../lib/logic'

const DRAFT_KEY = 'lantern-contact-draft-v1'
const MESSAGE_MAX = 600

function loadDraft(): ContactDraft {
  try {
    return parseDraft(window.localStorage.getItem(DRAFT_KEY))
  } catch {
    return { ...EMPTY_DRAFT }
  }
}

function Err({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} data-testid={id} role="alert" className="error-text">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M12 3 2.5 20h19L12 3Z" strokeLinejoin="round" />
        <path d="M12 9.5v4.5M12 17h.01" />
      </svg>
      <span>{message}</span>
    </p>
  )
}

export function Contact() {
  const [draft, setDraft] = useState<ContactDraft>(loadDraft)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const skipSaveRef = useRef(false)

  useEffect(() => {
    if (skipSaveRef.current) return
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    } catch {
      /* storage unavailable — form still works in memory */
    }
  }, [draft])

  const update = (patch: Partial<ContactDraft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setErrors((prev) => {
      const next = { ...prev }
      for (const key of Object.keys(patch)) delete next[key]
      return next
    })
  }

  const toggleChannel = (channel: string) => {
    setDraft((d) => ({
      ...d,
      channels: d.channels.includes(channel)
        ? d.channels.filter((c) => c !== channel)
        : [...d.channels, channel],
    }))
  }

  const validateStep = (step: number, current: ContactDraft): Record<string, string> => {
    const errs: Record<string, string> = {}
    if (step === 1) {
      if (!current.name.trim()) errs.name = 'Tell us your name'
      if (!isValidEmail(current.email)) errs.email = 'Enter a valid email address'
      if (!current.brand.trim()) errs.brand = 'Which brand is this for?'
      if (current.website.trim() && normaliseWebsite(current.website) === null) {
        errs.website = 'Enter a valid website, like example.com'
      }
    }
    if (step === 2) {
      if (!current.goal) errs.goal = 'Choose a goal'
      if (!current.budget) errs.budget = 'Choose a budget so we can scope honestly'
    }
    if (step === 3) {
      if (!current.consent) errs.consent = 'Please confirm we can reply to you'
    }
    return errs
  }

  const focusField = (field: string) => {
    window.requestAnimationFrame(() => {
      const host = document.querySelector<HTMLElement>(`[data-testid="field-${field}"]`)
      const target =
        host?.tagName === 'INPUT' || host?.tagName === 'TEXTAREA'
          ? host
          : host?.querySelector<HTMLElement>('input, textarea')
      target?.focus()
    })
  }

  const goNext = () => {
    const errs = validateStep(draft.step, draft)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      focusField(Object.keys(errs)[0] as string)
      return
    }
    setErrors({})
    update({ step: Math.min(3, draft.step + 1) })
  }

  const goBack = () => {
    setErrors({})
    update({ step: Math.max(1, draft.step - 1) })
  }

  const submit = () => {
    for (const step of [1, 2, 3]) {
      const errs = validateStep(step, draft)
      if (Object.keys(errs).length > 0) {
        setErrors(step === 3 ? errs : errs)
        update({ step })
        focusField(Object.keys(errs)[0] as string)
        return
      }
    }
    if (draft.website.trim()) {
      const normalised = normaliseWebsite(draft.website)
      if (normalised) update({ website: normalised })
    }
    skipSaveRef.current = true
    try {
      window.localStorage.removeItem(DRAFT_KEY)
    } catch {
      /* ignore */
    }
    setErrors({})
    setSubmittedRef(generateRef())
  }

  const resetAll = () => {
    skipSaveRef.current = false
    setDraft({ ...EMPTY_DRAFT })
    setErrors({})
    setSubmittedRef(null)
    try {
      window.localStorage.removeItem(DRAFT_KEY)
    } catch {
      /* ignore */
    }
  }

  return (
    <section id="contact" data-testid="contact-section" className="mx-auto max-w-3xl px-4 py-20 sm:px-6" aria-labelledby="contact-heading">
      <div data-reveal>
        <p className="eyebrow">Start here</p>
        <h2 id="contact-heading" className="mt-4 text-4xl font-bold sm:text-5xl" style={{ fontFamily: 'Georgia, serif' }}>
          Tell us where it hurts.
        </h2>
        <p className="mt-4 text-lg leading-relaxed">
          Three steps, two minutes. We reply within one business day with honest next steps — including
          “we’re not the right fit” if that’s true.
        </p>
      </div>

      <div data-reveal className="card-dark mt-10 p-5 sm:p-8" style={{ background: 'var(--card-bg)' }}>
        {submittedRef ? (
          <div data-testid="form-success" role="status" className="fade-up text-center">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#EFD6AC" strokeWidth="2" aria-hidden="true" className="mx-auto">
              <circle cx="12" cy="12" r="10" />
              <path d="m8 12.5 2.7 2.7L16.5 9" />
            </svg>
            <h3 className="mt-4 text-2xl font-bold" style={{ fontFamily: 'Georgia, serif' }}>
              Received. We’ll reply within one business day.
            </h3>
            <p className="mt-2 font-semibold tracking-widest">Ref: {submittedRef}</p>
            <p className="mx-auto mt-3 max-w-md opacity-90">
              Thanks, {draft.name.split(' ')[0] || 'there'} — {draft.brand || 'your brand'} is officially on the
              whiteboard. Check your inbox at {draft.email} tomorrow.
            </p>
            <button type="button" data-testid="contact-reset" className="btn-primary mt-6" onClick={resetAll}>
              Send another
            </button>
          </div>
        ) : (
          <form
            data-testid="contact-form"
            noValidate
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="flex items-center justify-between gap-4">
              <p data-testid="step-indicator" aria-live="polite" className="font-bold tracking-wide">
                Step {draft.step} of 3
              </p>
              <div className="flex gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className="h-2.5 rounded-full"
                    style={{
                      width: n === draft.step ? 30 : 12,
                      background: n <= draft.step ? '#C44900' : 'transparent',
                      border: '2px solid #EFD6AC',
                      transition: 'width 0.3s ease',
                    }}
                  />
                ))}
              </div>
            </div>
            <p className="mt-1 font-semibold opacity-85">
              {draft.step === 1 && '1. About your brand'}
              {draft.step === 2 && '2. Goals & budget'}
              {draft.step === 3 && '3. Review & send'}
            </p>

            {draft.step === 1 && (
              <div className="fade-up mt-6 space-y-5">
                <div className="field">
                  <label htmlFor="f-name" className="mb-1.5 block font-bold">Your name *</label>
                  <input
                    id="f-name"
                    data-testid="field-name"
                    type="text"
                    autoComplete="name"
                    aria-required="true"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    value={draft.name}
                    onChange={(e) => update({ name: e.target.value })}
                  />
                  <Err id="name-error" message={errors.name} />
                </div>
                <div className="field">
                  <label htmlFor="f-email" className="mb-1.5 block font-bold">Email *</label>
                  <input
                    id="f-email"
                    data-testid="field-email"
                    type="email"
                    autoComplete="email"
                    aria-required="true"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    value={draft.email}
                    onChange={(e) => update({ email: e.target.value })}
                  />
                  <Err id="email-error" message={errors.email} />
                </div>
                <div className="field">
                  <label htmlFor="f-brand" className="mb-1.5 block font-bold">Brand / company *</label>
                  <input
                    id="f-brand"
                    data-testid="field-brand"
                    type="text"
                    aria-required="true"
                    aria-invalid={Boolean(errors.brand)}
                    aria-describedby={errors.brand ? 'brand-error' : undefined}
                    value={draft.brand}
                    onChange={(e) => update({ brand: e.target.value })}
                  />
                  <Err id="brand-error" message={errors.brand} />
                </div>
                <div className="field">
                  <label htmlFor="f-website" className="mb-1.5 block font-bold">Website <span className="font-normal opacity-80">(optional)</span></label>
                  <input
                    id="f-website"
                    data-testid="field-website"
                    type="text"
                    inputMode="url"
                    aria-invalid={Boolean(errors.website)}
                    aria-describedby={errors.website ? 'website-error' : undefined}
                    placeholder="example.com"
                    value={draft.website}
                    onChange={(e) => update({ website: e.target.value })}
                  />
                  <Err id="website-error" message={errors.website} />
                </div>
              </div>
            )}

            {draft.step === 2 && (
              <div className="fade-up mt-6 space-y-6">
                <fieldset data-testid="field-goal">
                  <legend className="font-bold">What does success look like? *</legend>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {GOALS.map((goal) => (
                      <label key={goal} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5" style={{ borderColor: draft.goal === goal ? '#C44900' : 'var(--border)' }}>
                        <input type="radio" name="goal" value={goal} checked={draft.goal === goal} onChange={(e) => update({ goal: e.target.value })} style={{ accentColor: '#C44900', width: 18, height: 18 }} />
                        <span>{goal}</span>
                      </label>
                    ))}
                  </div>
                  <Err id="goal-error" message={errors.goal} />
                </fieldset>

                <fieldset data-testid="field-budget">
                  <legend className="font-bold">Monthly budget *</legend>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {BUDGETS.map((budget) => (
                      <label key={budget} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5" style={{ borderColor: draft.budget === budget ? '#C44900' : 'var(--border)' }}>
                        <input type="radio" name="budget" value={budget} checked={draft.budget === budget} onChange={(e) => update({ budget: e.target.value })} style={{ accentColor: '#C44900', width: 18, height: 18 }} />
                        <span>{budget}</span>
                      </label>
                    ))}
                  </div>
                  <Err id="budget-error" message={errors.budget} />
                </fieldset>

                <fieldset data-testid="field-channels">
                  <legend className="font-bold">Where are you active now? <span className="font-normal opacity-80">(optional)</span></legend>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {CHANNELS.map((channel) => {
                      const on = draft.channels.includes(channel)
                      return (
                        <label key={channel} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2" style={{ borderColor: on ? '#C44900' : 'var(--border)', background: on ? 'rgba(196,73,0,0.22)' : 'transparent' }}>
                          <input type="checkbox" checked={on} onChange={() => toggleChannel(channel)} style={{ accentColor: '#C44900', width: 17, height: 17 }} />
                          <span className="font-semibold">{channel}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
              </div>
            )}

            {draft.step === 3 && (
              <div className="fade-up mt-6 space-y-5">
                <div data-testid="form-summary" className="rounded-2xl border p-4 leading-relaxed" style={{ borderColor: 'var(--border)' }}>
                  <p><strong>Name:</strong> {draft.name}</p>
                  <p><strong>Email:</strong> {draft.email}</p>
                  <p><strong>Brand:</strong> {draft.brand}</p>
                  {draft.website.trim() && <p><strong>Website:</strong> {draft.website}</p>}
                  <p><strong>Goal:</strong> {draft.goal}</p>
                  <p><strong>Budget:</strong> {draft.budget}</p>
                  <p><strong>Channels:</strong> {draft.channels.length ? draft.channels.join(', ') : 'None selected yet'}</p>
                </div>
                <div className="field">
                  <label htmlFor="f-message" className="mb-1.5 block font-bold">
                    Anything else? <span className="font-normal opacity-80">(optional)</span>
                  </label>
                  <textarea
                    id="f-message"
                    data-testid="field-message"
                    rows={4}
                    maxLength={MESSAGE_MAX}
                    aria-describedby="message-counter"
                    value={draft.message}
                    onChange={(e) => update({ message: e.target.value.slice(0, MESSAGE_MAX) })}
                  />
                  <p id="message-counter" data-testid="message-counter" aria-live="polite" className="mt-1.5 text-right text-sm font-semibold opacity-85">
                    {draft.message.length}/{MESSAGE_MAX}
                  </p>
                </div>
                <div>
                  <label className="flex min-h-11 cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      data-testid="field-consent"
                      checked={draft.consent}
                      onChange={(e) => update({ consent: e.target.checked })}
                      aria-required="true"
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? 'consent-error' : undefined}
                      style={{ accentColor: '#C44900', width: 19, height: 19, marginTop: 2 }}
                    />
                    <span>Email me back about this enquiry. No spam, no list-selling — just a human reply. *</span>
                  </label>
                  <Err id="consent-error" message={errors.consent} />
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              {draft.step > 1 ? (
                <button type="button" data-testid="contact-back" className="btn-ghost" onClick={goBack}>
                  ← Back
                </button>
              ) : (
                <span className="text-sm font-semibold opacity-80">Draft saves as you type.</span>
              )}
              {draft.step < 3 ? (
                <button type="button" data-testid="contact-next" className="btn-primary" onClick={goNext}>
                  Continue →
                </button>
              ) : (
                <button type="button" data-testid="contact-submit" className="btn-accent" style={{ fontSize: '1rem' }} onClick={submit}>
                  Send it →
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
