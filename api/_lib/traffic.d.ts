// Types for traffic.js, so the app (Admin -> App clicks) can use the same rules.
export const BLOCKED_COUNTRIES: Set<string>
export const GOOD_BOTS: RegExp
export const AUTOMATION: RegExp
export function countryOf(headers: Headers): string | null
export function pageBlockReason(headers: Headers): 'country' | 'no-user-agent' | 'automation' | null
export function countableClick(click: { country: string | null; device: string | null }): boolean
export function installableClick(click: { country: string | null; device: string | null }): boolean
