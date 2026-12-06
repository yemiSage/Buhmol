import { apiError } from '@/lib/errors'
import type { User, UserRole } from '@/types/domain'

import { getDb, persist } from './db'

/**
 * Mock auth. The real backend will use an httpOnly session cookie (or a bearer token, TBC); the
 * mock keeps a random token in localStorage so a refresh keeps you signed in.
 */
const TOKEN_KEY = 'buhmol.mock.session'
export const SESSION_HOURS = 12

export function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function startSession(userId: string): string {
  const token = crypto.randomUUID()
  getDb().sessions[token] = userId
  persist()
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Session lasts until reload when storage is unavailable.
  }
  return token
}

export function endSession() {
  const token = readToken()
  if (token) {
    delete getDb().sessions[token]
    persist()
  }
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Nothing to clean up.
  }
}

export function currentUser(): User | null {
  const token = readToken()
  const userId = token ? getDb().sessions[token] : undefined
  return getDb().users.find((u) => u.id === userId && u.status === 'active') ?? null
}

/** Throws UNAUTHENTICATED for visitors and FORBIDDEN for the wrong role, like the API will. */
export function requireUser(...roles: UserRole[]): User {
  const user = currentUser()
  if (!user) throw apiError('UNAUTHENTICATED', 'Sign in to continue.')
  if (roles.length > 0 && !roles.includes(user.role)) {
    throw apiError('FORBIDDEN', "You don't have permission to do this.")
  }
  return user
}

export const isStaff = (user: User | null) => user?.role === 'admin' || user?.role === 'super_admin'
