import { apiError } from '@/lib/errors'
import type { User, UserRole } from '@/types/domain'

import { getDb, persist } from './db'

/**
 * Mock auth. The real backend will use an httpOnly session cookie (or a bearer token, TBC); the
 * mock keeps a random token in localStorage so a refresh keeps you signed in.
 */
const TOKEN_KEY = 'buhmol.mock.session'
const ACCOUNTS_KEY = 'buhmol.mock.accounts'
export const SESSION_HOURS = 12

export function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function startSession(userId: string): string {
  const previous = accountTokens()
  const token = crypto.randomUUID()
  getDb().sessions[token] = userId
  persist()
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(
      ACCOUNTS_KEY,
      JSON.stringify([...previous.filter((t) => getDb().sessions[t] !== userId), token]),
    )
  } catch {
    // Session lasts until reload when storage is unavailable.
  }
  return token
}

export function endSession() {
  const remembered = accountTokens()
  const token = readToken()
  if (token) {
    delete getDb().sessions[token]
    persist()
  }
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(remembered.filter((t) => t !== token)))
  } catch {
    // Nothing to clean up.
  }
}

function accountTokens(): string[] {
  let saved: unknown = []
  try {
    saved = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? '[]')
  } catch {
    /* Ignore invalid storage. */
  }
  const active = readToken()
  return [
    ...new Set([
      ...(Array.isArray(saved) ? saved.filter((t): t is string => typeof t === 'string') : []),
      ...(active ? [active] : []),
    ]),
  ].filter((token) => !!getDb().sessions[token])
}

export function rememberedAccounts(): User[] {
  const ids = new Set(accountTokens().map((token) => getDb().sessions[token]))
  return getDb().users.filter((user) => ids.has(user.id) && user.status === 'active')
}

export function activateAccount(userId: string): User {
  const user = rememberedAccounts().find((account) => account.id === userId)
  const token = accountTokens().find((t) => getDb().sessions[t] === userId)
  if (!user || !token) throw apiError('UNAUTHENTICATED', 'Sign in to add this account first.')
  localStorage.setItem(TOKEN_KEY, token)
  return user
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
