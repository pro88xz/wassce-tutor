// Tests for the Content Security Policy (scripts/csp.mjs) and the headers in
// vercel.json. Run: npm run csp:test
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { test } from 'node:test'
import { APP_SOURCE, PUBLIC_SOURCE, appHeaderPolicy, headerProblems, pagePolicy, publicHeaderPolicy, withPagePolicy } from './csp.mjs'

const vercel = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
const directives = (policy) => Object.fromEntries(policy.split('; ').map((d) => { const [name, ...values] = d.split(' '); return [name, values] }))

// Vercel matches "source" with path-to-regexp; these are the two patterns written as plain regular expressions.
const app = new RegExp(`^${APP_SOURCE.replace('/:path*', '(?:/.*)?')}$`)
const pub = new RegExp(`^${PUBLIC_SOURCE}$`)

test('every path gets exactly one of the two policies', () => {
  const appPaths = ['/auth', '/subjects', '/subject/1', '/topic/5/terms', '/lesson/9', '/paper/2', '/q/123', '/tutor', '/tutor-dashboard', '/tutor-dashboard/review', '/affiliate-dashboard', '/profile', '/account', '/practice', '/progress', '/onboarding', '/subscribe', '/reset-password', '/admin', '/admin/app-clicks', '/_shell']
  const publicPaths = ['/', '/about', '/wassce', '/wassce/mathematics/number-bases/1', '/tutors', '/tutors/maths', '/affiliate', '/blog/x', '/universities', '/beampad', '/questions', '/lessons', '/privacy', '/go/beampad', '/api/email/c', '/assets/a.js', '/_shell.html', '/404.html']
  for (const p of appPaths) assert.ok(app.test(p) && !pub.test(p), `${p} should be an app path`)
  for (const p of publicPaths) assert.ok(pub.test(p) && !app.test(p), `${p} should be a public path`)
})

test('vercel.json sends the policies csp.mjs describes', () => {
  assert.deepEqual(headerProblems(vercel), [])
})

test('the app policy allows only our own scripts and services, and sends data only to them', () => {
  const d = directives(appHeaderPolicy())
  assert.deepEqual(d['script-src'], ["'self'", "'unsafe-inline'", 'https://accounts.google.com', 'https://www.googletagmanager.com', 'https://challenges.cloudflare.com'])
  assert.ok(!d['connect-src'].includes('https:'), 'connect-src must not allow every https host')
  assert.deepEqual(d['object-src'], ["'none'"])
  assert.deepEqual(d['frame-ancestors'], ["'none'"])
  assert.ok('upgrade-insecure-requests' in d)
})

test('the public policy limits nothing an advert needs', () => {
  const d = directives(publicHeaderPolicy())
  for (const limited of ['script-src', 'connect-src', 'frame-src', 'img-src', 'default-src', 'style-src', 'upgrade-insecure-requests']) assert.ok(!(limited in d), limited)
  assert.deepEqual(d['object-src'], ["'none'"])
  assert.deepEqual(d['base-uri'], ["'self'"])
  assert.deepEqual(d['form-action'], ["'self'"])
})

test('an app page gets a <meta> policy with the hash of each of its own inline scripts', () => {
  const html = '<html><head><meta charset="utf-8"/><script>boot()</script><script type="application/ld+json">{}</script><script src="/a.js"></script></head><body></body></html>'
  const out = withPagePolicy(html)
  const hash = `'sha256-${crypto.createHash('sha256').update('boot()').digest('base64')}'`
  assert.ok(out.startsWith('<html><head><meta charset="utf-8"/><meta http-equiv="Content-Security-Policy"'))
  assert.ok(pagePolicy(html).includes(hash))
  assert.equal(pagePolicy(html).match(/sha256-/g).length, 1, 'only executable inline scripts are hashed')
  assert.ok(!directives(pagePolicy(html))['script-src'].includes("'unsafe-inline'"))
  assert.equal(withPagePolicy(out), out, 'writing it twice changes nothing')
})
