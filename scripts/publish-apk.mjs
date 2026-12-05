// Publishes the freshly-built APK. Run after `npm run apk` (npm run apk:ship does both).
//
// The APK is a GitHub release asset (this repository's releases), not a file
// on Supabase Storage: every download from Supabase counted against its egress
// allowance, and the APK is tens of megabytes. GitHub serves release downloads
// at no cost. Visitors and the app never see the GitHub address directly:
//
//   https://wasscetutor.com/download/android   (vercel.json redirects it to
//   the newest release's wassce-tutor.apk)
//
// is what the site's download button opens and what the update manifest
// (version.json, still on Supabase Storage: a few hundred bytes) gives the
// installed apps, which only accept update links on Supabase or wasscetutor.com.
//
// Needs the GitHub CLI, signed in with write access to the repository
// (`gh auth login`), and VITE_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.

import { createClient } from '@supabase/supabase-js'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import 'dotenv/config'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const APK_PATH = 'android/app/build/outputs/apk/release/app-release.apk'
const REPO = 'pro88xz/wassce-tutor'
const ASSET = 'wassce-tutor.apk' // vercel.json's /download/android points at this name
const DOWNLOAD_URL = 'https://wasscetutor.com/download/android'
const BUCKET = 'apk'

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env')
  process.exit(1)
}

try {
  statSync(APK_PATH)
} catch {
  console.error(`APK not found at ${APK_PATH}. Run 'npm run apk' first.`)
  process.exit(1)
}

if (spawnSync('gh', ['auth', 'status'], { stdio: 'ignore' }).status !== 0) {
  console.error('The GitHub CLI (gh) is missing or not signed in. Install it from https://cli.github.com and run: gh auth login')
  process.exit(1)
}

const pkg = JSON.parse(readFileSync('package.json', 'utf-8'))
const tag = `v${pkg.version}`
const sizeMB = (statSync(APK_PATH).size / 1024 / 1024).toFixed(2)

// The asset takes its file's name, so upload a copy named wassce-tutor.apk.
const staging = mkdtempSync(join(tmpdir(), 'wassce-apk-'))
const asset = join(staging, ASSET)
copyFileSync(APK_PATH, asset)
try {
  const exists = spawnSync('gh', ['release', 'view', tag, '--repo', REPO], { stdio: 'ignore' }).status === 0
  if (exists) {
    console.log(`Replacing ${ASSET} (${sizeMB} MB) on the existing GitHub release ${tag}...`)
    execFileSync('gh', ['release', 'upload', tag, asset, '--repo', REPO, '--clobber'], { stdio: 'inherit' })
  } else {
    console.log(`Creating GitHub release ${tag} with ${ASSET} (${sizeMB} MB)...`)
    execFileSync(
      'gh',
      ['release', 'create', tag, asset, '--repo', REPO, '--title', `WASSCE Tutor ${pkg.version} (Android)`, '--notes', 'Android app. Install it from https://wasscetutor.com.', '--latest'],
      { stdio: 'inherit' },
    )
  }
} catch (e) {
  console.error(`GitHub release failed: ${e.message}`)
  process.exit(1)
} finally {
  rmSync(staging, { recursive: true, force: true })
}
console.log(`APK published. Download link: ${DOWNLOAD_URL}`)

// The update manifest, so installed apps offer the new version.
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const manifest = { version: pkg.version, apkUrl: DOWNLOAD_URL, releasedAt: new Date().toISOString() }
const { error: manifestErr } = await supabase.storage.from(BUCKET).upload('version.json', Buffer.from(JSON.stringify(manifest, null, 2)), {
  contentType: 'application/json',
  upsert: true,
  cacheControl: '60',
})
if (manifestErr) {
  // The APK is already downloadable from the site; only the in-app update notice waits.
  console.error(`Manifest upload failed (${manifestErr.message}). The APK is live, but installed apps will not offer the update until this script runs again successfully.`)
  process.exit(1)
}
console.log(`Manifest published: version ${pkg.version}`)

// The APK that used to be served from Supabase Storage: removed, so no old
// link keeps downloading it from there.
const { error: removeErr } = await supabase.storage.from(BUCKET).remove([ASSET])
if (removeErr) console.warn(`Could not remove the old ${ASSET} from Supabase Storage (${removeErr.message}); remove it in the dashboard.`)
