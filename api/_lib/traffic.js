// Traffic that is not a person who could use WASSCE Tutor or install BeamPad,
// in one place:
//   - the WASSCE pages turn it away (middleware.js at the root of the repo)
//   - the tracking links (api/_lib/go.js) still send it on to Google Play but
//     do not count the click
//   - Admin -> App clicks leaves it out of older clicks too
//     (src/routes/admin.app-clicks.tsx), so every period reads the same way.
//
// Aggressive on purpose (29 November 2026): desktop clicks and clicks from
// countries with no WASSCE candidates (Bangladesh first) were automated. Edit
// the list here; all three places follow it. Search engines and link previews
// (WhatsApp, Facebook...) from other countries are never turned away, so the
// pages stay in Google and shared links still show a preview.

/**
 * Countries with no WASSCE candidates whose traffic to the site and the
 * tracking links was automated: click farms, proxies and scrapers.
 * ISO 3166-1 alpha-2, as Vercel's x-vercel-ip-country gives it.
 */
export const BLOCKED_COUNTRIES = new Set([
  // South Asia
  'BD', 'PK', 'IN', 'NP', 'LK', 'BT', 'MV', 'AF',
  // South-East and East Asia
  'MM', 'KH', 'LA', 'VN', 'ID', 'PH', 'CN', 'HK',
  // Russia, Belarus and Central Asia
  'RU', 'BY', 'KZ', 'UZ', 'KG', 'TJ', 'TM',
  // Middle East
  'IR', 'IQ',
])

/** Search engines and link previews: let through (outside the blocked countries). */
export const GOOD_BOTS =
  /googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google|storebot-google|google-site-verification|bingbot|bingpreview|duckduckbot|applebot|yandexbot|facebookexternalhit|facebookcatalog|whatsapp|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|pinterestbot/i

/** Scripts, headless browsers and SEO scrapers: never a person. */
export const AUTOMATION =
  /headless|phantomjs|selenium|webdriver|puppeteer|playwright|python-requests|python-urllib|aiohttp|httpx|scrapy|curl\/|wget\/|go-http-client|java\/|libwww-perl|node-fetch|axios\/|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|blexbot|dataforseobot|serpstatbot|megaindex|zoominfobot|barkrowler|seekportbot|censysinspect|zgrab|masscan|nmap/i

/** The visitor's country from Vercel's header, or null. */
export function countryOf(headers) {
  const c = (headers.get('x-vercel-ip-country') || '').toUpperCase()
  return /^[A-Z]{2}$/.test(c) ? c : null
}

/**
 * Why a request for a WASSCE page should be turned away, or null to serve it:
 * a blocked country (whatever it claims to be), no user agent, or automation.
 * Search engines and link previews pass.
 */
export function pageBlockReason(headers) {
  const country = countryOf(headers)
  if (country && BLOCKED_COUNTRIES.has(country)) return 'country'
  const ua = headers.get('user-agent') || ''
  if (GOOD_BOTS.test(ua)) return null
  if (!ua.trim()) return 'no-user-agent'
  if (AUTOMATION.test(ua)) return 'automation'
  return null
}

/**
 * Whether a click on a tracking link is stored: not from a desktop computer
 * (desktop clicks were automated) and not from a blocked country. iPhones and
 * other devices are stored, so Admin can show them apart.
 */
export function countableClick({ country, device }) {
  if (device === 'desktop') return false
  if (country && BLOCKED_COUNTRIES.has(String(country).toUpperCase())) return false
  return true
}

/**
 * Whether a click counts in Admin's figures: a stored click from an Android
 * device, the only kind that can install BeamPad (an Android app). iPhone
 * clicks are shown apart as "can't install".
 */
export function installableClick(click) {
  return countableClick(click) && click.device === 'android'
}
