import { BEAMPAD, BEAMPAD_ICON, playUrl } from '@/content/beampad'
import { track } from '@/lib/analytics'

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
