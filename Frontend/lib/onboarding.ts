/**
 * Centralized helpers for onboarding state.
 * All localStorage accesses for `glossa_onboarding_complete` live here.
 */

const ONBOARDING_KEY = 'glossa_onboarding_complete'

export function isOnboardingComplete(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(ONBOARDING_KEY) === 'true'
}

export function markOnboardingComplete(): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(ONBOARDING_KEY, 'true')
}
