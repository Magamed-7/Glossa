/**
 * Centralised API client for the Glossa frontend.
 *
 * - Single source of truth for the backend base URL.
 * - Automatically attaches `Authorization: Bearer <token>` from localStorage.
 * - Adds `Content-Type: application/json` for non-GET requests that carry a body.
 * - Surfaces backend error messages via the returned object instead of throwing,
 *   so pages can render them in the UI without try/catch boilerplate.
 *
 * Usage:
 *   const { ok, data, error, status } = await api.post('/api/users/login/', { email, password })
 */

const TOKEN_KEY = 'glossa_access'
const REFRESH_KEY = 'glossa_refresh'

export type ApiOk<T>  = { ok: true;  status: number; data: T }
export type ApiErr   = { ok: false; status: number; data: any; error: string }
export type ApiResult<T> = ApiOk<T> | ApiErr

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function getStoredRefresh(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(REFRESH_KEY)
}

export function setTokens(access: string, refresh?: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_KEY, access)
  if (refresh) window.localStorage.setItem(REFRESH_KEY, refresh)
}

export function clearTokens() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_KEY)
}
export async function attemptSilentRefresh(): Promise<boolean> {
  return silentRefresh()
}


// Prevent concurrent refresh races
let _refreshPromise: Promise<boolean> | null = null

async function silentRefresh(): Promise<boolean> {
  if (_refreshPromise) return _refreshPromise
  _refreshPromise = (async () => {
    try {
      const res = await fetch('/api/users/token/cookie-refresh/', {
        method: 'POST',
        credentials: 'include',   // sends the httpOnly refresh cookie
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) { clearTokens(); return false }
      const data = await res.json()
      if (data.access) { setTokens(data.access); return true }
      return false
    } catch {
      clearTokens()
      return false
    } finally {
      _refreshPromise = null
    }
  })()
  return _refreshPromise
}

async function request<T = any>(
  method: string,
  path: string,
  body?: any,
  extraHeaders: Record<string, string> = {},
  _isRetry = false,
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { Accept: 'application/json', ...extraHeaders }

  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(path, {
      method,
      credentials: 'include',   // always send cookies (needed for refresh endpoint)
      headers,
      body: body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
    })
  } catch (e: any) {
    return { ok: false, status: 0, data: null, error: e?.message ?? 'Network error' }
  }

  // 401 → try a silent token refresh once, then retry the original request
  if (res.status === 401 && !_isRetry) {
    const refreshed = await silentRefresh()
    if (refreshed) {
      // Retry with the new access token (pass _isRetry=true to prevent infinite loop)
      return request<T>(method, path, body, extraHeaders, true)
    }
    // Refresh failed — user must log in again
    if (typeof window !== 'undefined') {
      clearTokens()
      // Only redirect if this isn't already an auth endpoint to avoid loops
      if (!path.includes('/api/users/login') && !path.includes('/api/users/register')) {
        window.location.href = '/login'
      }
    }
  }

  // 204 No Content
  if (res.status === 204) {
    return { ok: true, status: 204, data: null as any }
  }

  let data: any = null
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (res.ok) return { ok: true, status: res.status, data: data as T }

  const message =
    (data && typeof data === 'object' && (data.detail ?? data.message)) ||
    res.statusText ||
    'Request failed'
  return { ok: false, status: res.status, data, error: String(message) }
}

export const api = {
  get:    <T = any>(path: string, headers?: Record<string, string>) => request<T>('GET',    path, undefined, headers),
  post:   <T = any>(path: string, body?: any, headers?: Record<string, string>) => request<T>('POST',   path, body, headers),
  patch:  <T = any>(path: string, body?: any, headers?: Record<string, string>) => request<T>('PATCH',  path, body, headers),
  put:    <T = any>(path: string, body?: any, headers?: Record<string, string>) => request<T>('PUT',    path, body, headers),
  delete: <T = any>(path: string, headers?: Record<string, string>) => request<T>('DELETE', path, undefined, headers),
}

/* ---------- users-app helpers ---------- */
/* Thin wrappers around the central `api` so call-sites stay tidy and we
   don't sprinkle magic strings across components. */

export const usersApi = {
  register: (data: { username: string; email: string; password: string; phone?: string }) =>
    api.post('/api/users/register/', data),

  verifyEmail: (data: { email: string; code: string }) =>
    api.post('/api/users/verify-email/', data),

  resendVerification: (email: string) =>
    api.post('/api/users/resend-verification/', { email }),

  login: (email: string, password: string) =>
    api.post<{ access: string; refresh: string; user: any }>('/api/users/login/', { email, password }),

  refreshToken: (refresh: string) =>
    api.post<{ access: string; refresh: string }>('/api/users/token/refresh/', { refresh }),

  logout: (refresh: string) =>
    api.post('/api/users/logout/', { refresh }),

  changePassword: (old_password: string, new_password: string) =>
    api.post('/api/users/change-password/', { old_password, new_password }),

  me: () =>
    api.get('/api/users/me/'),

  updateProfile: (data: Record<string, any>) =>
    api.patch('/api/users/me/profile/', data),

  updateAccount: (data: Record<string, any>) =>
    api.patch('/api/users/me/account/', data),

  listLanguages: () =>
    api.get('/api/users/me/languages/'),

  addLanguage: (data: { language_code: string; level?: string; show_level?: boolean }) =>
    api.post('/api/users/me/languages/', data),

  updateLanguage: (id: string, data: { level?: string; show_level?: boolean }) =>
    api.patch(`/api/users/me/languages/${id}/`, data),

  removeLanguage: (id: string) =>
    api.delete(`/api/users/me/languages/${id}/`),

  listFriends: () =>
    api.get('/api/users/friends/'),

  incomingFriendRequests: () =>
    api.get('/api/users/friends/incoming/'),

  sendFriendRequest: (to_user: string) =>
    api.post('/api/users/friends/', { to_user }),

  respondFriendRequest: (id: string, action: 'accept' | 'reject') =>
    api.patch(`/api/users/friends/${id}/action/`, { action }),

  deleteFriend: (id: string) =>
    api.delete(`/api/users/friends/${id}/delete/`),

  publicProfile: (username: string) =>
    api.get(`/api/users/${username}/`),
}