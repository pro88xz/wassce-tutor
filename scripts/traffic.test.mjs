// Tests for the traffic rules (api/_lib/traffic.js) and the WASSCE pages'
// middleware (middleware.js). Run: npm run traffic:test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import middleware, { config } from '../middleware.js'
import { countableClick, installableClick, pageBlockReason } from '../api/_lib/traffic.js'

const PHONE = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
const WHATSAPP = 'WhatsApp/2.24.1.6 A'

const page = (headers) => middleware(new Request('https://wasscetutor.com/wassce/mathematics', { headers }))

test('the middleware runs on /wassce and everything under it', () => {
  assert.deepEqual(config.matcher, ['/wassce', '/wassce/:path*'])
})

test('people in Sierra Leone and elsewhere get the page, on a phone or a computer', () => {
  for (const [ua, country] of [[PHONE, 'SL'], [DESKTOP, 'SL'], [PHONE, 'GH'], [DESKTOP, 'GB'], [PHONE, 'US'], [PHONE, null]]) {
    const res = page({ 'user-agent': ua, ...(country ? { 'x-vercel-ip-country': country } : {}) })
    assert.equal(res.status, 200, `${ua} ${country}`)
    assert.equal(res.headers.get('x-middleware-next'), '1')
  }
})

test('search engines and link previews get the page', () => {
  for (const ua of [GOOGLEBOT, 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)', WHATSAPP, 'facebookexternalhit/1.1']) {
    assert.equal(page({ 'user-agent': ua, 'x-vercel-ip-country': 'US' }).headers.get('x-middleware-next'), '1', ua)
  }
})

test('blocked countries, empty user agents, scripts and scrapers are turned away', async () => {
  const cases = [
    [{ 'user-agent': PHONE, 'x-vercel-ip-country': 'BD' }, 'country'],
    [{ 'user-agent': DESKTOP, 'x-vercel-ip-country': 'pk' }, 'country'],
    [{ 'user-agent': GOOGLEBOT, 'x-vercel-ip-country': 'BD' }, 'country'],
    [{ 'x-vercel-ip-country': 'SL' }, 'no-user-agent'],
    [{ 'user-agent': 'python-requests/2.32', 'x-vercel-ip-country': 'US' }, 'automation'],
    [{ 'user-agent': 'curl/8.5.0', 'x-vercel-ip-country': 'DE' }, 'automation'],
    [{ 'user-agent': 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)', 'x-vercel-ip-country': 'FR' }, 'automation'],
    [{ 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/130.0 Safari/537.36', 'x-vercel-ip-country': 'US' }, 'automation'],
  ]
  for (const [headers, reason] of cases) {
    const res = page(headers)
    assert.equal(res.status, 403, JSON.stringify(headers))
    assert.equal(res.headers.get('x-blocked-reason'), reason)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.match(await res.text(), /not available/)
  }
  assert.equal(pageBlockReason(new Headers({ 'user-agent': PHONE, 'x-vercel-ip-country': 'SL' })), null)
})

test('stored clicks: desktops and blocked countries do not count', () => {
  assert.equal(countableClick({ country: 'SL', device: 'android' }), true)
  assert.equal(countableClick({ country: null, device: 'ios' }), true)
  assert.equal(countableClick({ country: 'SL', device: 'desktop' }), false)
  assert.equal(countableClick({ country: 'BD', device: 'android' }), false)
  assert.equal(countableClick({ country: 'bd', device: 'other' }), false)
})

test('only Android clicks count in Admin; iPhones are stored but shown apart', () => {
  assert.equal(installableClick({ country: 'SL', device: 'android' }), true)
  assert.equal(installableClick({ country: 'US', device: 'ios' }), false)
  assert.equal(countableClick({ country: 'US', device: 'ios' }), true)
  assert.equal(installableClick({ country: 'SL', device: 'other' }), false)
  assert.equal(installableClick({ country: 'BD', device: 'android' }), false)
  assert.equal(installableClick({ country: 'SL', device: 'desktop' }), false)
})
