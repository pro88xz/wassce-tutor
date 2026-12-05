// What a production build keeps between deploys, so it does not download the
// same lessons and questions from Supabase again on every deploy.
//
// Everything lives in node_modules/.cache/wassce-build/. Vercel keeps
// node_modules between builds (its build cache), so these files survive from
// one deploy to the next; a build without them (first deploy, "Redeploy
// without cache", a local build) just downloads everything, as before.
//
//   snapshot.json        this build's public lessons and questions, written by
//                        snapshot.mjs before `vite build`, read by the page list
//                        (scripts/public-page-list.ts) and the prerender
//                        (src/lib/public-content.ts) instead of Supabase.
//   snapshot-heavy.json  the big columns (lesson text, question text and
//                        options) by row id and updated_at, for the next deploy.
//   sync-*.json          which content files the syncs have already written
//                        (scripts/sync-notes.mjs, scripts/sync-questions.mjs).
//
// No side effects on import: the prerender imports this from the server bundle.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const cacheDir = () => join(process.cwd(), 'node_modules', '.cache', 'wassce-build')

export const SNAPSHOT = 'snapshot.json'

/** A snapshot older than this is from an earlier build, not this one. */
export const SNAPSHOT_MAX_AGE_MS = 6 * 60 * 60 * 1000

/** How long a sync trusts its record before checking every file against the database again. */
export const SYNC_RECHECK_MS = 24 * 60 * 60 * 1000

export function readJson(name, dir = cacheDir()) {
  try {
    return JSON.parse(readFileSync(join(dir, name), 'utf8'))
  } catch {
    return null
  }
}

/** Written whole or not at all (a half-written file would read as missing). */
export function writeJson(name, value, dir = cacheDir()) {
  mkdirSync(dir, { recursive: true })
  const file = join(dir, name)
  const tmp = `${file}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify(value))
  renameSync(tmp, file)
}

export function removeJson(name, dir = cacheDir()) {
  rmSync(join(dir, name), { force: true })
}

export const sha256 = (text) => createHash('sha256').update(text).digest('hex')

let snapshot
/**
 * This build's snapshot, or null: not during `npm run build` (the dev server
 * and other tools always read Supabase), no snapshot, or one left over from an
 * earlier build. Read once per process.
 */
export function readSnapshot({ env = process.env, now = Date.now(), dir } = {}) {
  if (env.npm_lifecycle_event !== 'build') return null
  const found = dir ? readJson(SNAPSHOT, dir) : (snapshot ??= readJson(SNAPSHOT))
  if (!found || !(now - Date.parse(found.builtAt) < SNAPSHOT_MAX_AGE_MS)) return null
  return found
}

/**
 * A sync's record of the content it has written: key (a file, a set) -> the
 * hash of what was written. A key whose hash is unchanged is skipped. The whole
 * record is dropped once a day, so a file is checked against the database (and
 * anything changed there by hand is put back) at least daily, as every deploy
 * used to do.
 */
export function syncRecord(name, { now = Date.now(), dir } = {}) {
  const saved = readJson(name, dir)
  const valid = saved && now - Date.parse(saved.startedAt) < SYNC_RECHECK_MS
  const record = valid ? saved : { startedAt: new Date(now).toISOString(), done: {} }
  return {
    /** True on the run where everything is checked again. */
    fresh: !valid,
    unchanged: (key, hash) => record.done[key] === hash,
    done: (key, hash) => {
      record.done[key] = hash
    },
    forget: (key) => {
      delete record.done[key]
    },
    save: () => writeJson(name, record, dir),
  }
}
