import { getDb } from './db'
import { startSession } from './session'

export { mockServices } from './handlers'
export { resetDb } from './db'
export { getMockControls, setMockControls } from './controls'
export { MOCK_PASSWORD } from './seed/people'

/** Dev panel only: sign in as any seeded user without a password. Not part of the API contract. */
export function devSignInAs(userId: string) {
  startSession(userId)
}

/**
 * Dev only: the newest email the mock "sent" of a kind, so screens can offer the link that would
 * be in the inbox. Not part of the API contract.
 */
export function devLatestEmail(kind: 'verify_email' | 'reset_password') {
  const record = getDb()
    .emailTokens.filter((t) => t.kind === kind && !t.usedAt)
    .at(-1)
  return record ? { token: record.token, email: record.email } : null
}

/** Dev panel only: the seeded accounts to switch between. */
export function devAccounts() {
  return getDb().users.map(({ id, name, email, role, companyRole, status }) => ({
    id,
    name,
    email,
    role,
    companyRole,
    status,
  }))
}
