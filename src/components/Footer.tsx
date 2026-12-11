import { NAV_SECTIONS } from './Nav'

export function Footer({ onNavigate }: { onNavigate: (id: string) => void }) {
  const year = new Date().getFullYear()
  return (
    <footer
      data-testid="site-footer"
      className="mt-4"
      style={{ background: '#04151F', color: '#EFD6AC' }}
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2.5">
            <img src="/assets/lantern-mark.svg" alt="" width="32" height="32" aria-hidden="true" />
            <span className="text-lg font-bold" style={{ fontFamily: 'Georgia, serif' }}>Lantern Social</span>
          </p>
          <p className="mt-3 max-w-xs leading-relaxed opacity-85">
            A fourteen-person studio for brands that want customers, not followers.
          </p>
          <p className="mt-3 font-semibold opacity-85">Lantern Social — a fictional agency built for evaluation.</p>
        </div>
        <nav aria-label="Footer">
          <p className="font-bold tracking-[0.18em] uppercase text-sm">Explore</p>
          <ul className="mt-3 space-y-2">
            {NAV_SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="font-semibold underline-offset-4 hover:underline"
                  style={{ color: '#EFD6AC' }}
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigate(s.id)
                  }}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-bold tracking-[0.18em] uppercase text-sm">Ready when you are</p>
          <p className="mt-3 leading-relaxed opacity-85">
            Two minutes now, honest answer within one business day.
          </p>
          <button
            type="button"
            data-testid="back-to-top"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-5 font-bold"
            style={{ borderColor: '#C44900', color: '#EFD6AC', background: 'transparent', cursor: 'pointer' }}
            onClick={() => onNavigate('top')}
          >
            Back to top ↑
          </button>
        </div>
      </div>
      <div className="border-t" style={{ borderColor: 'rgba(239,214,172,0.25)' }}>
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm opacity-80 sm:px-6">
          © {year} Lantern Social. Fictional brand; case metrics are illustrative.
        </p>
      </div>
    </footer>
  )
}
