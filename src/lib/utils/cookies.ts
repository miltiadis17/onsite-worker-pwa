/**
 * Cookie Utilities
 *
 * Helper functions for managing authentication cookies.
 * These cookies are used by middleware for server-side auth checks.
 */

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

/**
 * Set auth cookies for a master
 */
export function setAuthCookies(masterId: string, masterName: string): void {
  if (typeof document === 'undefined') return

  document.cookie = `master-id=${masterId}; path=/; max-age=${COOKIE_MAX_AGE}`
  document.cookie = `master-name=${encodeURIComponent(masterName)}; path=/; max-age=${COOKIE_MAX_AGE}`
}

/**
 * Clear auth cookies
 */
export function clearAuthCookies(): void {
  if (typeof document === 'undefined') return

  document.cookie = 'master-id=; path=/; max-age=0'
  document.cookie = 'master-name=; path=/; max-age=0'
}

/**
 * Check if auth cookie exists
 */
export function hasAuthCookie(): boolean {
  if (typeof document === 'undefined') return false

  return document.cookie.split('; ').some(row => row.startsWith('master-id='))
}

/**
 * Get master ID from cookie
 */
export function getMasterIdFromCookie(): string | null {
  if (typeof document === 'undefined') return null

  const cookie = document.cookie
    .split('; ')
    .find(row => row.startsWith('master-id='))

  return cookie ? cookie.split('=')[1] : null
}
