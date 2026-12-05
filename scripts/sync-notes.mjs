// Publish editorial notes from content/notes/ into the lessons table on every
// production deploy, so new or corrected notes go live without a manual import.
//
// Runs at the start of `npm run build`, after the question sync and before
// the prerender, so a new free lesson gets its public page in the same
// deploy. Only manifest
// entries with "auto_sync": true are touched (the earlier notes stay under the
// manual Admin -> Import lessons route). Each note is matched by topic and
// slug: new notes are inserted, changed notes are updated, nothing is deleted,
// and review fields (reviewed_by, reviewed_at, is_public) are never changed.
// An entry may list "retire": [slugs] of older lessons in its topic that it
// replaces; those are unpublished (is_published = false), never deleted.
// Their public URLs then need a redirect: run "npm run notes:redirects"
// (scripts/notes/redirects.mjs) and commit vercel.json; CI checks it.
//
// A note already written by an earlier deploy (its file and manifest entry
// unchanged, as recorded in node_modules/.cache: scripts/build-cache/cache.mjs)
// is skipped without reading it back from the database: reading back every
// lesson on every deploy used a large share of Supabase's egress allowance.
// The record is dropped once a day, so every note is still checked against the
// database daily.
//
// Needs SUPABASE_SECRET_KEY (Vercel, Production only), like the question sync.
// Without it, it does nothing, so local builds never touch the real database.
// A failure is reported in the build log but does not stop the deploy.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import { sha256, syncRecord } from './build-cache/cache.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'content/notes')
const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

/** The lesson slug, the same rule import_lessons() uses. */
const slugOf = (title) =>
  title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-').toLowerCase().replace(/-+/g, '-').replace(/^-|-$/g, '')
// Change this when the sync writes something new, so every note is written again.
const SYNC_VERSION = 1
const words = (s) => (s.match(/\b[\p{L}\p{N}][\p{L}\p{N}'’-]*\b/gu) ?? []).length

function isSecret(k) {
  if (k.startsWith('sb_secret_')) return true
  try {
    return JSON.parse(Buffer.from(k.split('.')[1], 'base64url').toString('utf8')).role === 'service_role'
  } catch {
    return false
  }
}

async function main() {
  if (!key || !url) {
    console.log('[notes] SUPABASE_SECRET_KEY or Supabase URL not set: skipping the notes sync.')
    return
  }
  if (!isSecret(key)) {
    console.error('[notes] NOTES SYNC SKIPPED: SUPABASE_SECRET_KEY is not a secret key.')
    return
  }
  const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'))
  const all = (manifest.lessons || []).filter((e) => e.auto_sync === true)
  if (!all.length) return
  // Each entry with what it would write; the hash covers everything that decides it.
  const record = syncRecord('sync-notes.json')
  const read = all.map((e) => {
    try {
      const content = readFileSync(join(dir, e.file), 'utf8').replace(/\r\n?/g, '\n').trim()
      const hash = sha256(JSON.stringify([SYNC_VERSION, e.subject, e.topic, e.slug ?? null, e.title, e.est_minutes ?? null, e.sort_order ?? null, e.retire ?? null, content]))
      return { e, content, hash }
    } catch (error) {
      return { e, error } // reported with the other failures below
    }
  })
  const todo = read.filter((r) => r.error || !record.unchanged(r.e.file, r.hash))
  const skipped = all.length - todo.length
  if (!todo.length) {
    console.log(`[notes] ${all.length} auto-sync notes, all written by an earlier deploy and unchanged since: nothing to do.`)
    return
  }
  const entries = todo.map((r) => r.e)
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })

  const subjectNames = [...new Set(entries.map((e) => e.subject))]
  const { data: subjects, error: sErr } = await db.from('subjects').select('id,name').in('name', subjectNames)
  if (sErr) throw new Error(`subjects: ${sErr.message}`)
  const subjectId = new Map(subjects.map((s) => [s.name, s.id]))

  let inserted = 0
  let updated = 0
  let unchanged = 0
  let retired = 0
  for (const { e, content, hash, error: readError } of todo) {
    try {
      if (readError) throw readError
      const sid = subjectId.get(e.subject)
      if (!sid) throw new Error(`subject "${e.subject}" not found`)
      const { data: topic, error: tErr } = await db.from('topics').select('id').eq('subject_id', sid).eq('slug', e.topic).maybeSingle()
      if (tErr) throw new Error(`topics: ${tErr.message}`)
      if (!topic) throw new Error(`topic "${e.topic}" not found in ${e.subject}`)
      const row = {
        topic_id: topic.id,
        slug: e.slug || slugOf(e.title),
        title: e.title.trim(),
        content,
        est_minutes: Number.isInteger(e.est_minutes) ? e.est_minutes : Math.max(5, Math.ceil(words(content) / 180)),
        sort_order: Number.isInteger(e.sort_order) ? e.sort_order : 1,
        is_published: true,
      }
      const { data: existing, error: lErr } = await db
        .from('lessons')
        .select('id,title,content,est_minutes,sort_order')
        .eq('topic_id', row.topic_id)
        .eq('slug', row.slug)
        .maybeSingle()
      if (lErr) throw new Error(`lessons: ${lErr.message}`)
      if (!existing) {
        const { error } = await db.from('lessons').insert(row)
        if (error) throw new Error(`insert: ${error.message}`)
        inserted++
      } else if (existing.title !== row.title || existing.content !== row.content || existing.est_minutes !== row.est_minutes || existing.sort_order !== row.sort_order) {
        const { error } = await db.from('lessons').update({ title: row.title, content: row.content, est_minutes: row.est_minutes, sort_order: row.sort_order }).eq('id', existing.id)
        if (error) throw new Error(`update: ${error.message}`)
        updated++
      } else {
        unchanged++
      }
      // "retire": slugs of older lessons in the same topic that this note
      // replaces. They are unpublished (never deleted), so students' progress
      // rows stay and an admin can bring one back by publishing it again.
      if (Array.isArray(e.retire) && e.retire.length) {
        const { data: gone, error } = await db
          .from('lessons')
          .update({ is_published: false })
          .eq('topic_id', row.topic_id)
          .in('slug', e.retire.filter((s) => s !== row.slug))
          .eq('is_published', true)
          .select('id')
        if (error) throw new Error(`retire: ${error.message}`)
        retired += gone?.length ?? 0
      }
      record.done(e.file, hash)
    } catch (err) {
      record.forget(e.file)
      console.error(`[notes] NOTE SYNC FAILED for ${e.file}: ${err.message}`)
    }
  }
  record.save()
  console.log(
    `[notes] ${all.length} auto-sync notes: ${inserted} new, ${updated} updated, ${unchanged} unchanged, ${retired} older lessons retired` +
      (skipped ? `; ${skipped} skipped, written by an earlier deploy and unchanged since.` : ' (all checked against the database).'),
  )
}

main().catch((e) => console.error(`[notes] NOTES SYNC FAILED: ${e.message}`))
