// Lean Android web assets: the SPA shell, JS/CSS and static UI files.
// Lesson HTML, question pages and other prerendered content stay on the
// server; the app fetches them from Supabase at runtime.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const client = path.join(root, 'dist/client')
const out = path.join(root, 'dist/android')
const shell = path.join(client, '_shell.html')

if (!fs.existsSync(shell)) {
  console.error('[android-webdir] dist/client/_shell.html missing. Run the Capacitor web build first.')
  process.exit(1)
}

fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

const copyDir = (from, to) => {
  fs.mkdirSync(to, { recursive: true })
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name)
    const dest = path.join(to, entry.name)
    if (entry.isDirectory()) copyDir(src, dest)
    else fs.copyFileSync(src, dest)
  }
}

fs.copyFileSync(shell, path.join(out, 'index.html'))
if (fs.existsSync(path.join(client, 'assets'))) copyDir(path.join(client, 'assets'), path.join(out, 'assets'))

// UI chrome and landing photos. Lesson text and practice questions are not
// copied: those pages fetch from Supabase when the student opens them.
const keepPublic = ['favicon.ico', 'favicon.svg', 'favicon-16.png', 'favicon-32.png', 'favicon-48.png', 'favicon-192.png', 'favicon-512.png', 'apple-touch-icon.png', 'logo.png', 'brand', 'icons.svg', 'img']
for (const name of keepPublic) {
  const src = path.join(root, 'public', name)
  if (!fs.existsSync(src)) continue
  const dest = path.join(out, name)
  if (fs.statSync(src).isDirectory()) copyDir(src, dest)
  else fs.copyFileSync(src, dest)
}

const bytes = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => {
    const p = path.join(dir, e.name)
    return n + (e.isDirectory() ? bytes(p) : fs.statSync(p).size)
  }, 0)

console.log(`[android-webdir] wrote ${out} (${(bytes(out) / 1024 / 1024).toFixed(2)} MB), no prerendered lessons`)
