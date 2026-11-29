// "Popular WASSCE topics": links to the topics and lessons people search for
// most, by the words they search with (src/content/popular-topics.ts has the
// list and why). On the homepage and /wassce. Plain links in the prerendered
// HTML, grouped by subject.
import { ArrowUpRight } from 'lucide-react'
import { POPULAR_TOPICS } from '@/content/popular-topics'
import { SubjectIcon } from '@/components/SubjectIcon'
import { subjectTheme } from '@/lib/subject-theme'

/**
 * The groups and their links; the heading is the page's (it differs between the homepage and /wassce).
 * Drawn as one index rather than a card per subject: the groups flow in columns divided by hairlines,
 * so short and long groups pack without empty card space.
 */
export function PopularTopicLinks({ className = '' }: { className?: string }) {
  return (
    <div className={`site-card px-1 py-2 sm:px-3 sm:py-4 ${className}`}>
      <ul className="columns-1 gap-0 sm:columns-2 lg:columns-3 [column-rule:1px_solid_color-mix(in_srgb,var(--border)_75%,transparent)]">
        {POPULAR_TOPICS.map((g) => {
          const { palette } = subjectTheme(g.slug)
          return (
            <li key={g.slug} className="break-inside-avoid px-4 pb-5 pt-4 sm:px-6">
              <p className={`flex items-center gap-2.5 text-[11.5px] font-bold uppercase tracking-[.14em] ${palette.text}`}>
                <SubjectIcon slug={g.slug} size="sm" /> {g.subject}
              </p>
              <ul className="mt-2.5 divide-y divide-[color-mix(in_srgb,var(--border)_65%,transparent)]">
                {g.links.map((l) => (
                  <li key={l.path}>
                    <a
                      href={l.path}
                      className="group flex min-h-11 items-center justify-between gap-3 py-2 text-[15px] font-semibold leading-snug tracking-[-.01em] text-foreground transition-colors hover:text-primary"
                    >
                      <span>{l.label}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-muted-foreground/50 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
