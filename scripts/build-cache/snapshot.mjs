// Build step (npm run build, after the syncs, before `vite build`): this
// build's public lessons and questions, written once to
// node_modules/.cache/wassce-build/snapshot.json (see cache.mjs). The page
// list and the prerender read them from there instead of from Supabase.
//
// Why: each deploy used to download the full text of every lesson and every
// question from Supabase several times (the page list, the prerender's bulk
// reads, and one read per lesson page). With deploys many times a day, that
// alone used more than the Free plan's 5 GB of egress a month. Now a deploy
// downloads:
//   - the small columns of every row (ids, dates, order, reviewer byline), and
//   - the big ones (lesson text; question stem, explanation, options) only for
//     rows that are new or whose updated_at changed since the last deploy.
// The big columns are kept for the next deploy in snapshot-heavy.json. Once a
// day that file starts again from empty, so anything updated_at does not
// show is right again within a day.
//
// If the snapshot cannot be made, the build reads Supabase directly, as before.
import { pathToFileURL } from 'node:url'
import { readJson, removeJson, writeJson, SNAPSHOT } from './cache.mjs'

const HEAVY_CACHE = 'snapshot-heavy.json'
export const HEAVY_MAX_AGE_MS = 24 * 60 * 60 * 1000

/**
 * light: read for every row on every deploy. heavy: read only for new or
 * changed rows. optional: left out when the view does not have them yet (an
 * older database). page: rows per light request (1,000 is the API's most).
 * chunk: ids per heavy request (lesson text is large).
 */
export const TABLES = {
  lessons: {
    view: 'wassce_public_lessons',
    light: ['id', 'topic_id', 'slug', 'title', 'est_minutes', 'sort_order', 'reviewed_at', 'updated_at', 'reviewer_name', 'reviewer_bio', 'reviewer_tutor_slug', 'reviewer_credential', 'reviewer_verified'],
    optional: ['reviewer_tutor_slug', 'reviewer_credential', 'reviewer_verified'],
    heavy: ['content'],
    page: 1000,
    chunk: 50,
  },
  questions: {
    view: 'wassce_public_questions',
    light: ['id', 'paper_id', 'topic_id', 'image_url', 'position', 'reviewed_at', 'updated_at'],
    optional: [],
    heavy: ['stem', 'explanation', 'options'],
    page: 500,
    chunk: 150,
  },
}

const chunks = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size))

/** A REST reader for the public views: get(path, range?) -> rows. Retries server errors and rate limits. */
export function restReader(url, key, { attempts = 4, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  return async function get(path, range) {
    for (let attempt = 1; ; attempt++) {
      let failure
      try {
        const res = await fetch(`${url}/rest/v1/${path}`, {
          headers: { apikey: key, Authorization: `Bearer ${key}`, ...(range ? { Range: range } : {}) },
        })
        if (res.ok) return await res.json()
        const body = await res.text()
        failure = `HTTP ${res.status} ${body.slice(0, 300)}`
        // A 4xx other than a rate limit will not succeed on a retry.
        if (res.status < 500 && res.status !== 429) throw Object.assign(new Error(failure), { final: true, missingColumn: body.includes('42703') })
      } catch (e) {
        if (e.final) throw e
        failure = String(e)
      }
      if (attempt >= attempts) throw new Error(`${failure} (after ${attempts} attempts)`)
      await wait(1000 * 2 ** (attempt - 1))
    }
  }
}

async function readAll(get, view, columns, size) {
  const rows = []
  for (let from = 0; ; from += size) {
    const page = await get(`${view}?select=${columns.join(',')}&order=id`, `${from}-${from + size - 1}`)
    rows.push(...page)
    if (page.length < size) return rows
  }
}

async function readLight(get, spec) {
  try {
    return await readAll(get, spec.view, spec.light, spec.page)
  } catch (e) {
    if (!e.missingColumn || spec.optional.length === 0) throw e
    return readAll(get, spec.view, spec.light.filter((c) => !spec.optional.includes(c)), spec.page)
  }
}

/**
 * The snapshot, and the heavy-column cache for the next deploy.
 * cache: the previous snapshot-heavy.json, or null.
 */
export async function makeSnapshot({ get, cache, now = Date.now(), log = console.log }) {
  const valid = cache && now - Date.parse(cache.startedAt) < HEAVY_MAX_AGE_MS
  const startedAt = valid ? cache.startedAt : new Date(now).toISOString()
  const snapshot = { builtAt: new Date(now).toISOString() }
  const next = { startedAt, tables: {} }
  for (const [name, spec] of Object.entries(TABLES)) {
    const known = (valid && cache.tables?.[name]) || {}
    const rows = await readLight(get, spec)
    const stale = rows.filter((r) => known[r.id]?.u !== r.updated_at).map((r) => r.id)
    const fetched = {}
    for (const ids of chunks(stale, spec.chunk)) {
      for (const h of await get(`${spec.view}?select=id,updated_at,${spec.heavy.join(',')}&id=in.(${ids.join(',')})`)) fetched[h.id] = h
    }
    const table = {}
    const merged = []
    for (const r of rows) {
      const f = fetched[r.id]
      const heavy = f ? { u: f.updated_at, ...Object.fromEntries(spec.heavy.map((c) => [c, f[c] ?? null])) } : known[r.id]
      if (!heavy) continue // removed between the two reads: the next deploy has the truth
      table[r.id] = heavy
      const { u: _u, ...columns } = heavy
      merged.push({ ...r, ...columns })
    }
    next.tables[name] = table
    snapshot[name] = merged
    log(`[snapshot] ${name}: ${merged.length} rows, ${stale.length} downloaded in full${valid ? '' : ' (daily full refresh)'}`)
  }
  return { snapshot, cache: next }
}

async function main() {
  // A snapshot from an earlier build must never stand in for this one.
  removeJson(SNAPSHOT)
  const { loadEnv } = await import('vite')
  const env = { ...loadEnv('production', process.cwd(), 'VITE_'), ...process.env }
  const url = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) {
    console.log('[snapshot] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY not set: no snapshot, the build reads Supabase directly.')
    return
  }
  try {
    const { snapshot, cache } = await makeSnapshot({ get: restReader(url, key), cache: readJson(HEAVY_CACHE) })
    writeJson(HEAVY_CACHE, cache)
    writeJson(SNAPSHOT, snapshot)
  } catch (e) {
    console.error(`[snapshot] Could not make the snapshot (${e instanceof Error ? e.message : e}); the build reads Supabase directly.`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main()
