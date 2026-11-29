import { useRouterState } from '@tanstack/react-router'
import { BEAMPAD, BEAMPAD_ICON, playUrl } from '@/content/beampad'
import { isAdFreePath, isAppPath } from '@/lib/ads'
import { track } from '@/lib/analytics'

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /** The page places BeamPad's ad inside its own content, so the layout adds none (BeamPadPageAd). */
    ownAd?: boolean
  }
}

/**
 * BeamPad's ad on WASSCE Tutor's public pages (the studio's own app, served
 * from this site, so no ad network is involved).
 *
 * Drawn like a standard responsive display ad rather than a section of the
 * page: an "Advertisement" caption, a light bordered card with the app's icon,
 * name, one line about it, the advertiser and an Install button. It is at most
 * a leaderboard wide (728 px), centred, and lays itself out for the width it is
 * given (a container query), so it fits a lesson column, an article or a
 * full-width page alike. It takes no margin of its own: the page's spacing
 * places it. The whole card is one link, through the tracking link, so every
 * click is counted under "sponsored" and the page (Admin -> App clicks).
 *
 * The words come from the Google Play listing (src/content/beampad.ts): no
 * claim beyond it, no rating.
 */
export function BeamPadSponsoredBanner({ page }: { page: string }) {
  return (
    <aside aria-label="Advertisement" className="@container mx-auto w-full max-w-[728px]">
      <p aria-hidden className="mb-1 text-center text-[10px] font-medium uppercase tracking-[.08em] text-muted-foreground/80">
        Advertisement
      </p>
      <a
        href={playUrl('sponsored', page)}
        target="_blank"
        rel="sponsored noopener"
        onClick={() => track('beampad_play_click', { placement: 'sponsored', page })}
        className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border border-border bg-card p-3 text-left shadow-[0_1px_2px_rgba(60,64,67,.12)] transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a73e8] @md:grid-cols-[auto_minmax(0,1fr)_auto] @md:gap-x-4 @md:p-4"
      >
        <img
          src={BEAMPAD_ICON.src}
          alt=""
          width={56}
          height={56}
          loading="lazy"
          decoding="async"
          className="h-12 w-12 rounded-xl @md:h-14 @md:w-14"
        />
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold leading-snug text-foreground group-hover:underline">{BEAMPAD.storeName}</span>
          <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">
            Turn your phone into a Bluetooth keyboard, mouse and TV remote.
          </span>
          <span className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="rounded-[3px] border border-current px-1 font-bold leading-[14px]">Ad</span>
            <span className="truncate">{BEAMPAD.developer} · Free · Google Play</span>
          </span>
        </span>
        <span className="col-span-2 inline-flex h-9 items-center justify-center rounded-full bg-[#1a73e8] px-5 text-sm font-medium text-white transition-colors group-hover:bg-[#1765cc] @md:col-span-1">
          Install
        </span>
      </a>
    </aside>
  )
}

/** Public pages without the ad: the legal pages. The app's screens, sign-in and the dashboards are not public pages (src/lib/ads.ts). */
const NO_AD = /^\/(privacy|terms)(\/|$)/

/** The click-tracking tag for a page, from its route: "/wassce/$subject/questions" -> "wassce_questions", "/" -> "home". */
function routeTag(routeId: string): string {
  const parts = routeId
    .split('/')
    .filter((p) => p && !p.startsWith('$'))
    .map((p) => p.replace(/_$/, ''))
  return (parts.join('_') || 'home').toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 60)
}

/**
 * BeamPad's ad on every public page that does not place it itself (those mark
 * their route with staticData.ownAd): at the end of the page's content, above
 * the footer. Never on the legal pages, a page that does not exist, the app's
 * screens (sign-in, the dashboards, study, account, admin) or "/" as the
 * student's dashboard. Rendered in the root layout (src/routes/__root.tsx), so
 * a new public page carries it without being told to.
 */
export function BeamPadPageAd() {
  const pathname = useRouterState({ select: (st) => st.location.pathname })
  const leaf = useRouterState({ select: (st) => st.matches[st.matches.length - 1]?.routeId ?? '' })
  const skip = useRouterState({
    select: (st) =>
      st.matches.some(
        (m) =>
          m.staticData?.ownAd === true ||
          m.status === 'notFound' ||
          (m.error as { isNotFound?: boolean } | undefined)?.isNotFound === true ||
          m.routeId === '/$',
      ),
  })
  if (skip || isAppPath(pathname) || isAdFreePath(pathname) || NO_AD.test(pathname)) return null
  return (
    <div className="mt-4">
      <BeamPadSponsoredBanner page={routeTag(leaf)} />
    </div>
  )
}
