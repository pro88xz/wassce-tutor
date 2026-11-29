// Vercel Routing Middleware: runs at the edge before a WASSCE page (/wassce
// and everything under it) is served, and turns away traffic that is not a
// person who could use the site (api/_lib/traffic.js): blocked countries,
// requests with no user agent, scripts, headless browsers and scrapers.
// Search engines and link previews pass. Everything else continues to the
// prerendered page as before.
import { pageBlockReason } from './api/_lib/traffic.js'

export const config = {
  matcher: ['/wassce', '/wassce/:path*'],
}

const BLOCKED_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Not available</title></head><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;color:#1f1c26"><h1 style="font-size:1.25rem">This page is not available</h1><p>WASSCE Tutor is for WASSCE candidates in West Africa. If you think you are seeing this by mistake, write to us from the contact page.</p></body></html>`

export default function middleware(request) {
  const reason = pageBlockReason(request.headers)
  if (reason) {
    return new Response(BLOCKED_PAGE, {
      status: 403,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex',
        'X-Blocked-Reason': reason,
      },
    })
  }
  // Continue to the page (what @vercel/functions' next() returns).
  return new Response(null, { headers: { 'x-middleware-next': '1' } })
}
