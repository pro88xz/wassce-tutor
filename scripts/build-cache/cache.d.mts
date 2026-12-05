// Types for cache.mjs, for the page list and the prerender (TypeScript).

/** A public lesson as wassce_public_lessons gives it (reviewer columns depend on the migrations applied). */
export type SnapshotLesson = {
  id: string
  topic_id: string
  slug: string
  title: string
  content: string
  est_minutes: number | null
  sort_order: number
  reviewed_at: string | null
  updated_at: string
  reviewer_name: string | null
  reviewer_bio: string | null
  reviewer_tutor_slug?: string | null
  reviewer_credential?: string | null
  reviewer_verified?: boolean | null
}

/** A public question as wassce_public_questions gives it. */
export type SnapshotQuestion = {
  id: string
  paper_id: string
  topic_id: string
  stem: string
  image_url: string | null
  explanation: string | null
  position: number
  reviewed_at: string | null
  updated_at: string
  options: { label: string; content: string; is_correct: boolean }[]
}

export type BuildSnapshot = { builtAt: string; lessons: SnapshotLesson[]; questions: SnapshotQuestion[] }

export function cacheDir(): string
export const SNAPSHOT: string
export const SNAPSHOT_MAX_AGE_MS: number
export const SYNC_RECHECK_MS: number
export function readJson(name: string, dir?: string): unknown
export function writeJson(name: string, value: unknown, dir?: string): void
export function removeJson(name: string, dir?: string): void
export function sha256(text: string): string
export function readSnapshot(options?: { env?: Record<string, string | undefined>; now?: number; dir?: string }): BuildSnapshot | null
export function syncRecord(
  name: string,
  options?: { now?: number; dir?: string },
): {
  fresh: boolean
  unchanged(key: string, hash: string): boolean
  done(key: string, hash: string): void
  forget(key: string): void
  save(): void
}
