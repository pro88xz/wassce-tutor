import { createFileRoute, Link, useNavigate, useRouter } from '@tanstack/react-router'
import { CONTACT } from '@/lib/contact'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Capacitor } from '@capacitor/core'
import {
  BookOpen,
  ChartLine,
  ChevronRight,
  ClipboardList,
  FileText,
  LifeBuoy,
  LogOut,
  Mail,
  MessageSquareWarning,
  Moon,
  Shield,
  Smartphone,
} from 'lucide-react'
import { privateHead } from '@/lib/seo'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { useProfile, useStudentSubjects } from '@/lib/queries'
import { checkAccess } from '@/lib/access'
import { FROM_PRICE, ONLINE_CHECKOUT, PLANS } from '@/lib/plans'
import { FREE_PRACTICE_INLINE } from '@/lib/free-plan'
import { MIN_PASSWORD_LENGTH } from '@/lib/password'
import { getTheme, toggleTheme, type Theme } from '@/lib/theme'
import { fetchLatestVersion, getInstalledVersion, isNewerVersion } from '@/lib/version'
import { initialsOf } from '@/lib/nav'
import { EmptyState, PageHeader, Pill, SectionCard, Skeleton } from '@/components/ds/Primitives'
import { Button } from '@/components/ui/button'
import type { Profile } from '@/lib/types'
import { SignInLink } from '@/components/auth/SignInLink'
import { isNativeGuest } from '@/lib/native'

export const Route = createFileRoute('/account')({
  head: privateHead('Account'),
  component: AccountPage,
})

const SUPPORT_EMAIL = CONTACT.email

function AccountPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const { data: profile, isLoading } = useProfile(user?.id ?? null)

  if (isNativeGuest(user)) {
    return (
      <div className="app-page mx-auto w-full max-w-5xl space-y-4 pt-6">
        <PageHeader title="Plans" subtitle="Lessons and practice are free. A plan adds the study tutor and mock exams." />
        <Button asChild>
          <Link to="/subscribe">See plans</Link>
        </Button>
      </div>
    )
  }

  if (!user) {
    // Between the session ending and the homepage appearing, stay quiet
    // rather than flashing the "sign in" prompt at someone who just signed out.
    if (signingOut) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center" role="status">
          <p className="text-muted-foreground">Signing you out…</p>
        </div>
      )
    }
    return (
      <div className="app-page mx-auto w-full max-w-5xl pt-6">
        <EmptyState
          title="Sign in to see your account"
          body="Your profile, plan and settings appear here once you're signed in."
          action={<Button asChild><SignInLink>Sign in</SignInLink></Button>}
        />
      </div>
    )
  }

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    // Load the homepage's data while the sign-out request is in flight, so the
    // homepage appears the moment the session ends instead of seconds later.
    void router.preloadRoute({ to: '/' }).catch(() => undefined)
    await signOut()
    // Replace, so Back does not return to an account page with nobody signed in.
    await navigate({ to: '/', replace: true })
  }

  return (
    <div className="app-page mx-auto w-full max-w-5xl space-y-5">
      <PageHeader title="Account" subtitle="Your profile, plan and settings." />
      {/* One column on phones and tablets; from 1280 px, who you are and what
          you study on the left, settings and help on the right. */}
      <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
        {isLoading || !profile ? (
          <>
            <div className="space-y-5" aria-busy="true">
              <Skeleton className="h-28" />
              <Skeleton className="h-40" />
            </div>
            <Skeleton className="h-48" />
          </>
        ) : (
          <>
            <div className="min-w-0 space-y-5">
              <ProfileSection profile={profile} email={user.email ?? ''} />
              <LearningSection userId={user.id} />
              <SubscriptionSection profile={profile} userId={user.id} />
            </div>
            <div className="min-w-0 space-y-5">
              <SecuritySection email={user.email ?? ''} />
              <PreferencesSection />
              <HelpSection />
              {profile.is_admin && (
                <SectionCard title="Admin tools" description="Only admins see this. Manage topics, lessons, question sets and payments.">
                  <Rows>
                    <Row to="/admin" icon={<Shield className="h-5 w-5" aria-hidden />} title="Open admin" />
                  </Rows>
                </SectionCard>
              )}
            </div>
          </>
        )}
      </div>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        aria-busy={signingOut}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border bg-card py-2 text-center font-semibold text-danger transition-colors hover:bg-danger/5 disabled:opacity-60 xl:ml-auto xl:w-auto xl:px-8"
      >
        <LogOut className="h-4 w-4" aria-hidden /> {signingOut ? 'Signing out…' : 'Sign out'}
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function ProfileSection({ profile, email }: { profile: Profile; email: string }) {
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile.full_name ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const display = profile.full_name?.trim() || 'Student'

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const next = name.trim()
    if (next.length < 2) {
      setError('Enter your name (at least 2 letters).')
      return
    }
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('profiles').update({ full_name: next }).eq('id', profile.id)
    setSaving(false)
    if (err) {
      setError("We couldn't save your name. Check your connection and try again.")
      return
    }
    await qc.invalidateQueries({ queryKey: ['profile', profile.id] })
    setEditing(false)
  }

  return (
    <SectionCard
      title="Profile"
      action={
        !editing && (
          <Button variant="outline" size="sm" onClick={() => { setName(profile.full_name ?? ''); setEditing(true) }}>
            Edit
          </Button>
        )
      }
    >
      {editing ? (
        <form onSubmit={save} className="space-y-3">
          <label htmlFor="full-name" className="block text-sm font-medium">Full name</label>
          <input
            id="full-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={80}
            className="h-11 w-full rounded-xl border border-input bg-card px-3 text-[15px] outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
            aria-describedby={error ? 'full-name-error' : undefined}
          />
          {error && <p id="full-name-error" className="text-sm text-danger">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
            <Button type="button" variant="outline" onClick={() => { setEditing(false); setError(null) }}>Cancel</Button>
          </div>
        </form>
      ) : (
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-soft text-lg font-bold text-primary">
            {initialsOf(profile.full_name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{display}</p>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
          </div>
        </div>
      )}
    </SectionCard>
  )
}

function LearningSection({ userId }: { userId: string }) {
  const { data: subjects, isLoading } = useStudentSubjects(userId)
  return (
    <SectionCard title="My learning" description="The WASSCE subjects you're preparing for.">
      {isLoading ? (
        <Skeleton className="h-8" />
      ) : subjects && subjects.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Your subjects">
          {subjects.map((s) => (
            <li key={s.id}><Pill className="bg-muted text-foreground">{s.name}</Pill></li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">You haven't chosen any subjects yet.</p>
      )}
      <Rows className="mt-4">
        <Row to="/onboarding" icon={<BookOpen className="h-5 w-5" aria-hidden />} title="Change subjects" body="Your faculty and the subjects you're sitting" />
        <Row to="/progress" icon={<ChartLine className="h-5 w-5" aria-hidden />} title="Progress" body="Lessons completed and practice scores by subject" />
        <Row to="/practice" icon={<ClipboardList className="h-5 w-5" aria-hidden />} title="Practice history" body="Every practice set and paper you've taken" />
      </Rows>
    </SectionCard>
  )
}

/* ------------------------------------------------------------------ */

type HistoryRow = {
  id: string
  plan: string
  amount_nle: number
  created_at: string
  /** Monime checkout, or a request paid on WhatsApp */
  via: 'monime' | 'whatsapp'
  status: string
  reference_code?: string
}

// Plans sold before the current ones, kept for payment history.
const OLD_PLAN_NAMES: Record<string, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
}

/**
 * A plan's name. The IDs 'term' and 'year' were kept when prices changed on
 * 8 November 2026 (migration 09): NLe 10 'term' was the 4-month Term pass and
 * NLe 25 'year' the Academic year; now they are Monthly (NLe 25) and Yearly (NLe 75).
 */
function planName(plan: string, amountNle?: number | null): string {
  if (plan === 'term') return amountNle === 10 ? 'Term pass' : 'Monthly'
  if (plan === 'year') return amountNle === 25 ? 'Academic year' : 'Yearly'
  return OLD_PLAN_NAMES[plan] ?? plan
}

const STATUS: Record<string, { label: string; tone: string }> = {
  completed: { label: 'Paid', tone: 'bg-success/10 text-success' },
  activated: { label: 'Paid', tone: 'bg-success/10 text-success' },
  pending: { label: 'Waiting for confirmation', tone: 'bg-warning/10 text-warning' },
  cancelled: { label: 'Cancelled', tone: 'bg-muted text-muted-foreground' },
  expired: { label: 'Not completed', tone: 'bg-muted text-muted-foreground' },
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** A table that does not exist yet (before its migration) reads as empty. */
const missingTable = (e: { code?: string } | null) => e?.code === 'PGRST205' || e?.code === '42P01'

function trialEnd(profile: Profile): string | null {
  if (!profile.trial_started_at) return null
  return new Date(new Date(profile.trial_started_at).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
}

function SubscriptionSection({ profile, userId }: { profile: Profile; userId: string }) {
  const access = checkAccess(profile)
  const payments = useQuery({
    queryKey: ['payment-history', userId],
    queryFn: async (): Promise<HistoryRow[]> => {
      const [online, whatsapp] = await Promise.all([
        supabase.from('payments').select('id, plan, amount_nle, status, created_at').eq('user_id', userId).in('status', ['completed', 'pending', 'cancelled', 'expired']).order('created_at', { ascending: false }).limit(12),
        supabase.from('payment_requests').select('id, plan, amount_nle, reference_code, status, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(12),
      ])
      if (online.error && !missingTable(online.error)) throw online.error
      if (whatsapp.error) throw whatsapp.error
      return [
        ...(online.data ?? []).map((r) => ({ ...r, via: 'monime' as const })),
        ...(whatsapp.data ?? []).map((r) => ({ ...r, via: 'whatsapp' as const })),
      ]
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, 12)
    },
  })

  const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`
  const ends = trialEnd(profile)
  let status: { pill: string; tone: string; line: ReactNode }
  switch (access.reason) {
    case 'admin':
      status = { pill: 'Admin', tone: 'bg-brand-soft text-primary', line: 'Admin accounts have full access. No plan needed.' }
      break
    case 'subscribed':
      status = {
        // A 'term' plan with more than a month left is an old 4-month Term pass.
        pill: !profile.subscription_plan
          ? 'Active plan'
          : profile.subscription_plan === 'term' && access.subscriptionDaysLeft > 31
            ? 'Term pass'
            : planName(profile.subscription_plan),
        tone: 'bg-success/10 text-success',
        line: (
          <>
            Full access until <strong className="font-semibold text-foreground">{formatDate(profile.subscription_expires_at!)}</strong> ({days(access.subscriptionDaysLeft)} left).
          </>
        ),
      }
      break
    case 'trial':
      status = {
        pill: 'Free trial',
        tone: 'bg-info/10 text-info',
        line: (
          <>
            {days(access.trialDaysLeft)} left{ends && <>, ending <strong className="font-semibold text-foreground">{formatDate(ends)}</strong></>}. After that every lesson and practice set stays free. Your progress is kept.
          </>
        ),
      }
      break
    default:
      status = {
        pill: profile.subscription_expires_at ? 'Plan ended' : 'Free account',
        tone: 'bg-muted text-muted-foreground',
        line: `Every lesson and ${FREE_PRACTICE_INLINE} are open. A plan adds the AI study tutor and timed mock exams, from ${FROM_PRICE} NLe.`,
      }
  }

  return (
    <SectionCard
      title="Subscription"
      action={access.reason !== 'admin' && (
        <Button size="sm" variant={access.reason === 'subscribed' ? 'outline' : 'default'} asChild>
          <Link to="/subscribe" search={{ plan: 'year' }}>{access.reason === 'subscribed' ? 'Add time' : 'See plans'}</Link>
        </Button>
      )}
    >
      <div className="space-y-2">
        <Pill className={status.tone}>{status.pill}</Pill>
        <p className="text-sm text-muted-foreground">{status.line}</p>
      </div>
      <p className="mt-4 flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">
        <Smartphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>{PLANS.map((p) => `${p.name}: ${p.priceNle} NLe for ${p.length}`).join(' · ')}. {ONLINE_CHECKOUT ? 'Pay once with a Monime USSD code on your phone; your plan switches on automatically when the payment is confirmed.' : 'Pay with Orange Money or AfriMoney on WhatsApp; we switch your plan on as soon as the payment arrives, usually within an hour.'} No automatic renewal.</span>
      </p>

      <h3 className="mt-5 text-sm font-semibold">Payment history</h3>
      {payments.isLoading ? (
        <Skeleton className="mt-2 h-14" />
      ) : payments.error ? (
        <p className="mt-2 text-sm text-muted-foreground">We couldn't load your payments. Check your connection and try again.</p>
      ) : payments.data && payments.data.length > 0 ? (
        <ul className="mt-2 divide-y rounded-xl border">
          {payments.data.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {planName(p.plan, p.amount_nle)} · {p.amount_nle} NLe
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(p.created_at)} · {p.via === 'monime' ? 'Online' : <>WhatsApp · Ref <span className="font-mono">{p.reference_code}</span></>}
                </p>
              </div>
              <Pill className={STATUS[p.status]?.tone ?? 'bg-muted text-muted-foreground'}>{STATUS[p.status]?.label ?? p.status}</Pill>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No payments yet.</p>
      )}
    </SectionCard>
  )
}

/* ------------------------------------------------------------------ */

function SecuritySection({ email }: { email: string }) {
  const [open, setOpen] = useState(false)
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (pw.length < MIN_PASSWORD_LENGTH) return setMsg({ ok: false, text: `Use at least ${MIN_PASSWORD_LENGTH} characters.` })
    if (pw !== confirm) return setMsg({ ok: false, text: "The two passwords don't match." })
    setBusy(true)
    setMsg(null)
    const { error } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) return setMsg({ ok: false, text: error.message || "We couldn't change your password. Try again." })
    setPw('')
    setConfirm('')
    setOpen(false)
    setMsg({ ok: true, text: 'Password changed. Use the new one next time you sign in.' })
  }

  const field = 'h-11 w-full rounded-xl border border-input bg-card px-3 text-[15px] outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30'

  return (
    <SectionCard title="Sign-in and security" description={<>You sign in with <span className="font-medium text-foreground">{email}</span>.</>}>
      {open ? (
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="block text-sm font-medium">New password</label>
            <input id="new-password" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className={field} placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="block text-sm font-medium">Confirm new password</label>
            <input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
          </div>
          {msg && !msg.ok && <p className="text-sm text-danger" role="alert">{msg.text}</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</Button>
            <Button type="button" variant="outline" onClick={() => { setOpen(false); setMsg(null) }}>Cancel</Button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {msg?.ok && <p className="text-sm text-success" role="status">{msg.text}</p>}
          <Button variant="outline" onClick={() => { setOpen(true); setMsg(null) }}>Change password</Button>
        </div>
      )}
    </SectionCard>
  )
}

function PreferencesSection() {
  const [theme, setTheme] = useState<Theme>(getTheme())
  // /account is client-rendered only (vercel.json sends it to the SPA shell), so this is safe at first render.
  const [native] = useState(() => typeof window !== 'undefined' && Capacitor.isNativePlatform())
  const on = theme === 'sepia'

  return (
    <SectionCard title="Preferences">
      <Rows>
        <li>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => setTheme(toggleTheme())}
            className="flex min-h-14 w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-muted/50"
          >
            <Moon className="h-5 w-5 text-muted-foreground" aria-hidden />
            <span className="flex-1">
              <span className="block font-semibold">Reading mode</span>
              <span className="block text-xs text-muted-foreground">Warmer colours for studying at night</span>
            </span>
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-input'}`} aria-hidden>
              <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${on ? 'left-5' : 'left-0.5'}`} />
            </span>
          </button>
        </li>
        <EmailPreference />
      </Rows>
      {native && <AppUpdates />}
    </SectionCard>
  )
}

/** Study tips and reminders by email (the email engine, migration 16). Hidden until the database has it. */
function EmailPreference() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const key = ['email-preference', user?.id]
  const { data: status } = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from('email_preferences').select('marketing_status').eq('user_id', user!.id).maybeSingle()
      if (error) return 'unavailable' as const
      return (data?.marketing_status ?? 'not_subscribed') as 'subscribed' | 'unsubscribed' | 'not_subscribed'
    },
  })
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!status || status === 'unavailable') return null
  const on = status === 'subscribed'

  const toggle = async () => {
    setSaving(true)
    setFailed(false)
    const { data, error } = await supabase.rpc('set_my_marketing_preference', { p_subscribed: !on, p_source: 'account_settings' })
    if (error) setFailed(true)
    else queryClient.setQueryData(key, data)
    setSaving(false)
  }

  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-busy={saving}
        disabled={saving}
        onClick={toggle}
        className="flex min-h-14 w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-muted/50 disabled:opacity-60"
      >
        <Mail className="h-5 w-5 text-muted-foreground" aria-hidden />
        <span className="flex-1">
          <span className="block font-semibold">Study tips by email</span>
          <span className="block text-xs text-muted-foreground">
            {failed ? 'Could not save. Please try again.' : 'Reminders, tips and news. Payment emails always arrive.'}
          </span>
        </span>
        <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-input'}`} aria-hidden>
          <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${on ? 'left-5' : 'left-0.5'}`} />
        </span>
      </button>
    </li>
  )
}

function AppUpdates() {
  const [status, setStatus] = useState<'idle' | 'checking' | 'current' | 'available' | 'failed'>('idle')
  const [latest, setLatest] = useState<{ version: string; apkUrl: string } | null>(null)

  const check = async () => {
    setStatus('checking')
    const manifest = await fetchLatestVersion()
    if (!manifest) return setStatus('failed')
    if (isNewerVersion(manifest.version, getInstalledVersion())) {
      setLatest({ version: manifest.version, apkUrl: manifest.apkUrl })
      setStatus('available')
    } else {
      setStatus('current')
    }
  }

  return (
    <div className="mt-4 space-y-2">
      <p className="text-sm font-semibold">App version {getInstalledVersion()}</p>
      {status === 'available' && latest ? (
        <div className="space-y-2 rounded-xl border border-primary/30 bg-brand-soft/50 p-3">
          <p className="text-sm font-semibold">Version {latest.version} is ready to install</p>
          <Button onClick={() => { window.location.href = latest.apkUrl }}>Install update</Button>
        </div>
      ) : (
        <>
          <Button variant="outline" onClick={check} disabled={status === 'checking'}>
            {status === 'checking' ? 'Checking…' : 'Check for updates'}
          </Button>
          {status === 'current' && <p className="text-sm text-muted-foreground" role="status">You have the latest version.</p>}
          {status === 'failed' && <p className="text-sm text-muted-foreground" role="status">We couldn't check right now. Try again later.</p>}
        </>
      )}
    </div>
  )
}

function HelpSection() {
  const report = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Problem report: WASSCE Tutor')}&body=${encodeURIComponent(
    'What happened:\n\nWhat I expected:\n\nPage or lesson:\n\nPhone or computer:\n',
  )}`
  return (
    <SectionCard title="Help and support" description="We read every message and usually reply within a day.">
      <Rows>
        <Row href={`mailto:${SUPPORT_EMAIL}`} icon={<Mail className="h-5 w-5" aria-hidden />} title="Email support" body={SUPPORT_EMAIL} />
        <Row href={report} icon={<MessageSquareWarning className="h-5 w-5" aria-hidden />} title="Report a problem" body="A wrong answer, a broken page or anything that looks off" />
        <Row to="/wassce" icon={<LifeBuoy className="h-5 w-5" aria-hidden />} title="WASSCE guide" body="Subjects, exam format and how to prepare" />
        <Row to="/terms" icon={<FileText className="h-5 w-5" aria-hidden />} title="Terms and privacy" body="How the service works and how we handle your data" />
      </Rows>
    </SectionCard>
  )
}

/* ------------------------------------------------------------------ */

function Rows({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <ul className={`divide-y overflow-hidden rounded-xl border ${className}`}>{children}</ul>
}

function Row({ to, href, icon, title, body }: { to?: string; href?: string; icon: ReactNode; title: string; body?: string }) {
  const inner = (
    <>
      <span className="text-muted-foreground">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {body && <span className="block text-xs text-muted-foreground">{body}</span>}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    </>
  )
  const cls = 'flex min-h-14 items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50'
  return (
    <li>
      {to ? <Link to={to} className={cls}>{inner}</Link> : <a href={href} className={cls}>{inner}</a>}
    </li>
  )
}
