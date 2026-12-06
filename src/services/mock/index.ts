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
