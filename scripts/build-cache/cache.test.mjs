// npm run build-cache:test
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { readJson, readSnapshot, SNAPSHOT, syncRecord, writeJson } from './cache.mjs'
import { HEAVY_MAX_AGE_MS, makeSnapshot } from './snapshot.mjs'

const dirs = []
const tempDir = () => {
  const d = mkdtempSync(join(tmpdir(), 'wassce-build-cache-test-'))
  dirs.push(d)
  return d
}
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })))

const T0 = Date.parse('2026-12-05T10:00:00Z')
const HOUR = 60 * 60 * 1000

/** A fake database for the two views, recording what each request asked for. */
function fakeDb({ lessons, questions, missing = [] }) {
  const views = { wassce_public_lessons: lessons, wassce_public_questions: questions }
  const requests = []
  async function get(path, range) {
    const [view, query] = path.split('?')
    const params = new URLSearchParams(query)
    const columns = params.get('select').split(',')
    const bad = columns.find((c) => missing.includes(c))
    if (bad) throw Object.assign(new Error(`HTTP 400 {"code":"42703","message":"column ${bad} does not exist"}`), { final: true, missingColumn: true })
    let rows = [...views[view]].sort((a, b) => (a.id < b.id ? -1 : 1))
    const ids = params.get('id')?.match(/^in\.\((.*)\)$/)?.[1].split(',')
    if (ids) rows = rows.filter((r) => ids.includes(r.id))
    if (range) {
      const [from, to] = range.split('-').map(Number)
      rows = rows.slice(from, to + 1)
    }
    requests.push({ view, columns, ids: ids ?? null })
    return rows.map((r) => Object.fromEntries(columns.map((c) => [c, r[c] ?? null])))
  }
  return { get, requests, heavyIds: (view) => requests.filter((r) => r.view === view && r.ids).flatMap((r) => r.ids) }
}

const lesson = (id, updated_at, extra = {}) => ({
  id, topic_id: 't1', slug: `l-${id}`, title: `Lesson ${id}`, content: `text of ${id} at ${updated_at}`, est_minutes: 10, sort_order: 1,
  reviewed_at: null, updated_at, reviewer_name: null, reviewer_bio: null, reviewer_tutor_slug: null, reviewer_credential: null, reviewer_verified: false, ...extra,
})
const question = (id, updated_at) => ({
  id, paper_id: 'p1', topic_id: 't1', stem: `stem ${id} at ${updated_at}`, image_url: null, explanation: 'because', position: 1, reviewed_at: null, updated_at,
  options: [{ label: 'A', content: 'yes', is_correct: true }],
})
const quiet = () => {}

test('first build downloads everything and merges light and heavy columns', async () => {
  const db = fakeDb({ lessons: [lesson('a', '1'), lesson('b', '1')], questions: [question('q1', '1')] })
  const { snapshot, cache } = await makeSnapshot({ get: db.get, cache: null, now: T0, log: quiet })
  assert.deepEqual(snapshot.lessons, [lesson('a', '1'), lesson('b', '1')])
  assert.deepEqual(snapshot.questions, [question('q1', '1')])
  assert.deepEqual(db.heavyIds('wassce_public_lessons').sort(), ['a', 'b'])
  assert.equal(cache.tables.lessons.a.u, '1')
  assert.equal(snapshot.builtAt, new Date(T0).toISOString())
})

test('the next build downloads only new and changed rows, and drops removed ones', async () => {
  const first = fakeDb({ lessons: [lesson('a', '1'), lesson('b', '1'), lesson('c', '1')], questions: [question('q1', '1'), question('q2', '1')] })
  const { cache } = await makeSnapshot({ get: first.get, cache: null, now: T0, log: quiet })

  // b edited, c removed, d new; a's reviewer byline changed (a join: no new updated_at). q2 edited.
  const db = fakeDb({
    lessons: [lesson('a', '1', { reviewer_name: 'Ms Kamara' }), lesson('b', '2'), lesson('d', '1')],
    questions: [question('q1', '1'), question('q2', '2')],
  })
  const { snapshot, cache: next } = await makeSnapshot({ get: db.get, cache, now: T0 + HOUR, log: quiet })
  assert.deepEqual(db.heavyIds('wassce_public_lessons').sort(), ['b', 'd'])
  assert.deepEqual(db.heavyIds('wassce_public_questions'), ['q2'])
  assert.deepEqual(snapshot.lessons, [lesson('a', '1', { reviewer_name: 'Ms Kamara' }), lesson('b', '2'), lesson('d', '1')])
  assert.deepEqual(snapshot.questions, [question('q1', '1'), question('q2', '2')])
  assert.deepEqual(Object.keys(next.tables.lessons).sort(), ['a', 'b', 'd'])
  assert.equal(next.startedAt, cache.startedAt, 'the daily clock keeps running')
})

test('an unchanged database costs no heavy downloads', async () => {
  const data = { lessons: [lesson('a', '1')], questions: [question('q1', '1')] }
  const { cache } = await makeSnapshot({ get: fakeDb(data).get, cache: null, now: T0, log: quiet })
  const db = fakeDb(data)
  await makeSnapshot({ get: db.get, cache, now: T0 + HOUR, log: quiet })
  assert.equal(db.requests.filter((r) => r.ids).length, 0)
  assert.ok(db.requests.every((r) => !r.columns.includes('content') && !r.columns.includes('stem')))
})

test('a day after the cache started, everything is downloaded again', async () => {
  const data = { lessons: [lesson('a', '1')], questions: [question('q1', '1')] }
  const { cache } = await makeSnapshot({ get: fakeDb(data).get, cache: null, now: T0, log: quiet })
  const db = fakeDb(data)
  const { cache: next } = await makeSnapshot({ get: db.get, cache, now: T0 + HEAVY_MAX_AGE_MS + 1, log: quiet })
  assert.deepEqual(db.heavyIds('wassce_public_lessons'), ['a'])
  assert.deepEqual(db.heavyIds('wassce_public_questions'), ['q1'])
  assert.equal(next.startedAt, new Date(T0 + HEAVY_MAX_AGE_MS + 1).toISOString())
})

test('light reads are paged, and heavy reads go in chunks of ids', async () => {
  const many = Array.from({ length: 1203 }, (_, i) => question(`q${String(i).padStart(4, '0')}`, '1'))
  const db = fakeDb({ lessons: [], questions: many })
  const { snapshot } = await makeSnapshot({ get: db.get, cache: null, now: T0, log: quiet })
  assert.equal(snapshot.questions.length, 1203)
  assert.equal(db.requests.filter((r) => r.view === 'wassce_public_questions' && !r.ids).length, 3) // 500 + 500 + 203
  assert.ok(db.requests.filter((r) => r.ids).every((r) => r.ids.length <= 150))
})

test('an older database without the reviewer columns still gives a snapshot', async () => {
  const db = fakeDb({ lessons: [lesson('a', '1')], questions: [], missing: ['reviewer_credential'] })
  const { snapshot } = await makeSnapshot({ get: db.get, cache: null, now: T0, log: quiet })
  assert.equal(snapshot.lessons[0].content, 'text of a at 1')
  assert.equal('reviewer_credential' in snapshot.lessons[0], false)
})

test('a failed read fails the snapshot (the build then reads Supabase directly)', async () => {
  const get = async () => {
    throw new Error('HTTP 402 restricted')
  }
  await assert.rejects(makeSnapshot({ get, cache: null, now: T0, log: quiet }), /402/)
})

test('readSnapshot: only during npm run build, and only this build’s', () => {
  const dir = tempDir()
  const build = { npm_lifecycle_event: 'build' }
  assert.equal(readSnapshot({ env: build, now: T0, dir }), null, 'no file')
  writeJson(SNAPSHOT, { builtAt: new Date(T0).toISOString(), lessons: [], questions: [] }, dir)
  assert.ok(readSnapshot({ env: build, now: T0 + HOUR, dir }))
  assert.equal(readSnapshot({ env: { npm_lifecycle_event: 'dev' }, now: T0, dir }), null, 'dev server')
  assert.equal(readSnapshot({ env: {}, now: T0, dir }), null, 'not npm')
  assert.equal(readSnapshot({ env: build, now: T0 + 7 * HOUR, dir }), null, 'left over from an earlier build')
})

test('syncRecord: skips what was written, forgets failures, and checks everything again daily', () => {
  const dir = tempDir()
  const first = syncRecord('sync-x.json', { now: T0, dir })
  assert.equal(first.fresh, true)
  first.done('set-a', 'h1')
  first.done('set-b', 'h1')
  first.forget('set-b')
  first.save()

  const later = syncRecord('sync-x.json', { now: T0 + 23 * HOUR, dir })
  assert.equal(later.fresh, false)
  assert.equal(later.unchanged('set-a', 'h1'), true)
  assert.equal(later.unchanged('set-a', 'h2'), false, 'file changed')
  assert.equal(later.unchanged('set-b', 'h1'), false, 'failed last time')

  const nextDay = syncRecord('sync-x.json', { now: T0 + 25 * HOUR, dir })
  assert.equal(nextDay.fresh, true)
  assert.equal(nextDay.unchanged('set-a', 'h1'), false)
  nextDay.save()
  assert.equal(readJson('sync-x.json', dir).startedAt, new Date(T0 + 25 * HOUR).toISOString())
})
