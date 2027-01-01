// The signed-in session for the whole app (src/router.tsx wraps every page in
// it); read it with useAuth() from '@/lib/auth'.
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { Capacitor } from '@capacitor/core'
import { supabase } from '@/lib/supabase'
import { clearUnlocked } from '@/lib/adminGate'
import { captureCampaign, reportCampaign } from '@/lib/attribution'
import { AuthContext } from '@/lib/auth'
import { isNativeApp } from '@/lib/native'

/**
 * The payment API still needs a Supabase user id. On Android we create a
 * silent anonymous session so Monime checkout can run with no sign-in screen.
 * Needs "Anonymous sign-ins" enabled in the Supabase Auth settings.
 */
async function ensureNativeSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession()
  if (data.session) return data.session
  if (!isNativeApp()) return null
  const { data: anon, error } = await supabase.auth.signInAnonymously()
  if (error) {
    console.warn('[auth] anonymous session unavailable:', error.message)
    return null
  }
  return anon.session
}

/** Removes every Supabase session entry this app keeps on the device. */
function clearStoredSession() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (/^sb-.+-auth-token/.test(key)) localStorage.removeItem(key)
    }
  } catch {
    // Storage can be unavailable (private mode, blocked site data): nothing to clear.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    captureCampaign()
    // Get the current session on load. Whatever happens (including an error
    // reading it), the check must end, or the boot spinner would never clear.
    ensureNativeSession()
      .then((next) => setSession(next))
      .catch(() => setSession(null))
      .finally(() => setLoading(false))

    // Listen for auth changes (login, logout, token refresh)
    let lastUserId: string | null | undefined
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      // Re-require the admin password on sign-out, when a different account
      // signs in, or when the account's credentials change. Page loads
      // (INITIAL_SESSION) and hourly token refreshes keep the unlock, so a
      // reviewer isn't asked for the password on every refresh.
      const userId = session?.user?.id ?? null
      if (event === 'SIGNED_OUT' || event === 'USER_UPDATED' || (lastUserId !== undefined && userId !== lastUserId)) {
        clearUnlocked()
      }
      lastUserId = userId
      if (userId) void reportCampaign(userId)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  // The boot marker hides the prerendered landing page while a stored session
  // is restored (see BOOT_SCRIPT in routes/__root.tsx). Once the session check
  // has finished it must never be present, whatever the auth state is: it is
  // cleared here, after React has drawn the signed-in or signed-out screen, so
  // neither the landing page nor the spinner flashes in between. Outside the
  // Android app also drop "native-app", in case the boot script misdetected
  // the platform.
  useEffect(() => {
    if (loading) return
    document.documentElement.classList.remove('app-boot')
    if (!Capacitor.isNativePlatform()) document.documentElement.classList.remove('native-app')
  }, [loading, session])

  const signOut = async () => {
    clearUnlocked()
    const failed = await supabase.auth.signOut().then(
      ({ error }) => !!error,
      () => true,
    )
    if (failed) {
      // The server could not be reached, so Supabase kept the session. Signing
      // out must still work on this device (phones here are often shared and
      // connections drop), so end the session locally.
      clearStoredSession()
      setSession(null)
    }
    // The Android app stays usable after sign-out: start a fresh device account
    // so a later plan purchase still has a user id.
    if (isNativeApp()) {
      const next = await ensureNativeSession().catch(() => null)
      setSession(next)
    }
  }

  const user = session?.user ?? null
  return (
    <AuthContext.Provider
      value={{ session, user, loading, anonymous: !!user?.is_anonymous, signOut }}
    >
      {children}
    </AuthContext.Provider>
  )
}
