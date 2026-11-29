// The Android app's Content Security Policy. The app is the built site in a
// WebView (capacitor.config.ts), with no response headers and no adverts, so
// every page it carries gets the strict <meta> policy (scripts/csp.mjs), with
// the hashes of its own inline scripts.
// Run after "npx cap sync android" (npm run sync:android does).
import fs from 'node:fs'
import path from 'node:path'
import { withPagePolicy } from './csp.mjs'

const dir = path.resolve(import.meta.dirname, '..', 'android/app/src/main/assets/public')
if (!fs.existsSync(dir)) {
  console.error(`[android-csp] ${dir} not found: run "npx cap sync android" first`)
  process.exit(1)
}
const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []))
const pages = walk(dir)
for (const file of pages) fs.writeFileSync(file, withPagePolicy(fs.readFileSync(file, 'utf8')))
console.log(`[android-csp] wrote the strict Content-Security-Policy into ${pages.length} pages of the Android app`)
