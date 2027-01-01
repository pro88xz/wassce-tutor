// The closing call to action: one panel, one promise, one primary action.
import { StudyStartLink } from '@/components/StudyStartLink'
import { ArrowRight, Check, Smartphone } from 'lucide-react'

export function FinalCta() {
  return (
    <section className="site-band site-band-white" aria-labelledby="final-cta-heading">
      <div className="site-container">
        <div data-reveal className="site-brand-panel relative isolate overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-12 sm:py-24">
          {/* Faint concentric halos around the headline. */}
          <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[.07] shadow-[0_0_0_4.5rem_rgb(255_255_255/2.5%),0_0_0_9rem_rgb(255_255_255/1.5%)]" />
          <div className="relative mx-auto max-w-2xl">
            <h2 id="final-cta-heading" className="site-h2">Your WASSCE is <span className="site-accent">closer than you think.</span></h2>
            <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-white/80">Start with one topic today. It takes about a minute to set up your subjects and open your first lesson.</p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <StudyStartLink className="site-btn site-btn-lg site-btn-light">
                Start learning free <ArrowRight className="h-4 w-4" aria-hidden />
              </StudyStartLink>
              <a href="/wassce/subjects" className="site-btn site-btn-lg site-btn-glass">Browse the subjects</a>
            </div>
            <ul className="mt-8 flex flex-col items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-white/80 sm:flex-row sm:flex-wrap">
              <li className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-300" aria-hidden /> Free account, no card needed</li>
              <li className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-300" aria-hidden /> No automatic renewal</li>
              <li className="inline-flex items-center gap-2"><Smartphone className="h-4 w-4 text-violet-200" aria-hidden /> Works in any phone browser</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
