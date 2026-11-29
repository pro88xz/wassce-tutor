// The site's Content Security Policy, in one place.
//
// Two policies, so ads can run where they show and nothing else can run where
// accounts live:
//
//   App screens (sign-in, the dashboards, study screens, practice, progress,
//   the account, paying, admin: the paths served from /_shell, see vercel.json
//   and APP_PATH in src/lib/ads.ts). No adverts ever load there, so the policy
//   is strict: scripts only from this site and the three services the app
//   uses (Google sign-in, Google Analytics, Cloudflare Turnstile), and data
//   sent only to this site, Supabase and Google. Two copies are enforced:
//     1. a response header (vercel.json, APP_SOURCE), which cannot know each
//        page's inline scripts, so it allows inline scripts;
//     2. a <meta> tag written into the app shell, 404.html and every page of
//        the Android app (scripts/postbuild.mjs, scripts/android-csp.mjs)
//        with the SHA-256 of each inline script, so together with (1) a
//        script runs only if it is one of ours.
//
//   Public pages (everything else: lessons, notes, blog, home...). Monetag's
//   ads load scripts and frames from hosts that change, so scripts and
//   connections are not limited there. The light policy still stops
//   plugins (<object>/<embed>), a planted <base> tag that would redirect the
//   page's links and scripts, forms posting to another site, and framing by
//   another site. None of that affects an advert.
//
// scripts/postbuild.mjs fails the build if vercel.json's headers differ from
// what this file describes, so the two never drift apart.
import crypto from 'node:crypto'

/** The Supabase project (database, sign-in, storage, edge functions). */
const SUPABASE = 'cfclkwugbexrihloqofc.supabase.co'
/** Google sign-in on the web loads Google Identity Services from here. */
const GOOGLE = 'https://accounts.google.com'
/** Google Analytics (src/lib/analytics.ts): gtag.js, and the hosts it reports to. */
const GA_SCRIPT = 'https://www.googletagmanager.com'
const GA_CONNECT = ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com']
/**
 * Cloudflare Turnstile (src/lib/turnstile.ts): the check that a person, not a
 * download tool, pressed play on a lesson video. Its script and its frame come
 * from here (developers.cloudflare.com/turnstile/reference/content-security-policy).
 */
const TURNSTILE = 'https://challenges.cloudflare.com'

/** The app's paths: keep in step with APP_PATH in src/lib/ads.ts and the rewrites to /_shell in vercel.json. */
const APP_PATHS = '_shell|auth|subjects|subject|topic|lesson|paper|q|tutor|tutor-dashboard|affiliate-dashboard|profile|account|practice|progress|onboarding|subscribe|reset-password|admin'
/** vercel.json "source" of the strict header: the app's paths and everything under them. */
export const APP_SOURCE = `/(${APP_PATHS})/:path*`
/** vercel.json "source" of the light header: every other path (exactly one of the two matches any path). */
export const PUBLIC_SOURCE = `/((?!(?:${APP_PATHS})(?:/|$)).*)`

const STRICT = {
  'default-src': ["'self'"],
  // The site's API when the page is served from the Android app (https://localhost).
  'connect-src': ["'self'", 'https://wasscetutor.com', `https://${SUPABASE}`, `wss://${SUPABASE}`, GOOGLE, 'https://www.googleapis.com', 'https://oauth2.googleapis.com', ...GA_CONNECT],
  // Photographs and question images may be on any https host; never http.
  'img-src': ["'self'", 'data:', 'blob:', 'https:'],
  'font-src': ["'self'", 'data:'],
  // KaTeX positions maths with inline styles.
  'style-src': ["'self'", "'unsafe-inline'", GOOGLE],
  'frame-src': [GOOGLE, TURNSTILE],
  'worker-src': ["'self'", 'blob:'],
  'manifest-src': ["'self'"],
  // Pronunciation and listening clips (public/audio), which the Android app loads from the site.
  // Lesson videos play from memory (blob:, hls.js); their captions come from Supabase storage.
  'media-src': ["'self'", 'https://wasscetutor.com', 'blob:', `https://${SUPABASE}`],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
}
const STRICT_SCRIPTS = [GOOGLE, GA_SCRIPT, TURNSTILE]

const serialise = (directives) =>
  Object.entries(directives)
    .map(([name, values]) => (values.length ? `${name} ${values.join(' ')}` : name))
    .join('; ')

/** The strict header for the app screens. */
export function appHeaderPolicy() {
  return serialise({
    ...STRICT,
    'script-src': ["'self'", "'unsafe-inline'", ...STRICT_SCRIPTS],
    // Header-only directives: a <meta> policy cannot carry these.
    'frame-ancestors': ["'none'"],
    'upgrade-insecure-requests': [],
  })
}

/** The light header for public pages: nothing an advert needs is limited. */
export function publicHeaderPolicy() {
  return serialise({
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  })
}

const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
const isExecutable = (attrs) => {
  if (/\bsrc\s*=/.test(attrs)) return false
  const type = attrs.match(/\btype\s*=\s*"([^"]*)"/i)?.[1]?.toLowerCase()
  return !type || type === 'module' || type === 'text/javascript' || type === 'application/javascript'
}

/** The strict policy for one app page: its inline scripts by hash, nothing else inline. */
export function pagePolicy(html) {
  const hashes = new Set()
  for (const [, attrs, body] of html.matchAll(INLINE_SCRIPT)) {
    if (isExecutable(attrs) && body.length > 0) hashes.add(`'sha256-${crypto.createHash('sha256').update(body, 'utf8').digest('base64')}'`)
  }
  return serialise({ ...STRICT, 'script-src': ["'self'", ...hashes, ...STRICT_SCRIPTS] })
}

const META = /<meta http-equiv="Content-Security-Policy"[^>]*>/i

/** Writes (or replaces) the strict policy <meta> in an app page, straight after the charset declaration. */
export function withPagePolicy(html) {
  const clean = html.replace(META, '')
  const tag = `<meta http-equiv="Content-Security-Policy" content="${pagePolicy(clean)}"/>`
  const charset = clean.match(/<meta charset="[^"]*"\s*\/?>/i)
  if (charset) return clean.replace(charset[0], `${charset[0]}${tag}`)
  if (/<head[^>]*>/i.test(clean)) return clean.replace(/<head[^>]*>/i, (m) => `${m}${tag}`)
  throw new Error('no <head> to carry the Content-Security-Policy')
}

/** Problems with vercel.json's policy headers, or [] when they match this file. */
export function headerProblems(vercel) {
  const rules = vercel.headers ?? []
  const want = [
    [APP_SOURCE, appHeaderPolicy()],
    [PUBLIC_SOURCE, publicHeaderPolicy()],
  ]
  const problems = []
  for (const [source, value] of want) {
    const sent = rules.find((r) => r.source === source)?.headers?.find((h) => h.key === 'Content-Security-Policy')?.value
    if (sent !== value) problems.push(`{ "source": ${JSON.stringify(source)}, "headers": [{ "key": "Content-Security-Policy", "value": ${JSON.stringify(value)} }] }`)
  }
  const extra = rules.filter((r) => !want.some(([s]) => s === r.source) && r.headers?.some((h) => h.key === 'Content-Security-Policy'))
  for (const r of extra) problems.push(`remove the Content-Security-Policy from the rule for ${r.source}`)
  return problems
}
