import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { studyStartHref } from '@/lib/native'

/** Website: create an account. Android app: open the free subject catalogue. */
export function StudyStartLink({ className, children }: { className?: string; children: ReactNode }) {
  const href = studyStartHref()
  if (href === '/auth') {
    return (
      <Link to="/auth" className={className}>
        {children}
      </Link>
    )
  }
  return (
    <Link to="/wassce/subjects" className={className}>
      {children}
    </Link>
  )
}
