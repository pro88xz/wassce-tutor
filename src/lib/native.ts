// Android (Capacitor) helpers. The website keeps its sign-in screens; the
// installed app is usable without an account.
import { Capacitor } from '@capacitor/core'
import type { User } from '@supabase/supabase-js'

/** True inside the installed Android app (https://localhost WebView). */
export function isNativeApp(): boolean {
  return typeof window !== 'undefined' && Capacitor.isNativePlatform()
}

/** A silent device account created for payments, not a student who signed in. */
export function isAnonymousUser(user: User | null | undefined): boolean {
  return !!user?.is_anonymous
}

/**
 * Native visitors who have not signed in with email or Google. Anonymous
 * device accounts count as guests for browsing: they exist so Monime can
 * attach a payment to this phone.
 */
export function isNativeGuest(user: User | null | undefined): boolean {
  return isNativeApp() && (!user || isAnonymousUser(user))
}

/** Where "start studying" goes: the public catalogue in the app, sign-up on the website. */
export function studyStartHref(): '/wassce/subjects' | '/auth' {
  return isNativeApp() ? '/wassce/subjects' : '/auth'
}
