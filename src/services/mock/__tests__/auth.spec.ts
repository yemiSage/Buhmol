import { beforeEach, describe, expect, it } from 'vitest'

import { isApiError } from '@/lib/errors'
import { devLatestEmail, mockServices as api, resetDb, setMockControls } from '@/services/mock'
import { getDb } from '@/services/mock/db'
import type { RegisterInput } from '@/services/contracts'

async function failure(promise: Promise<unknown>) {
  try {
    await promise
  } catch (error) {
    return isApiError(error) ? { code: error.code, fields: error.fieldErrors } : null
  }
  return null
}

const company: RegisterInput = {
  accountType: 'company',
  name: 'Amaka Obi',
  companyName: 'Obi Bakeries',
  email: 'Amaka@Obibakes.example.com',
  phone: '0803 123 4567',
  password: 'crustandcrumb9',
  acceptTerms: true,
}

beforeEach(() => {
  localStorage.clear()
  resetDb()
  setMockControls({ latencyMs: 0, errorRate: 0, failNext: null })
})

describe('registration', () => {
  it('creates a company owner, signs them in unverified and sends a verification link', async () => {
    const { user } = await api.auth.register(company)
    expect(user).toMatchObject({
      email: 'amaka@obibakes.example.com',
      phone: '+234 803 123 4567',
      companyRole: 'owner',
      emailVerified: false,
    })
    expect(getDb().companies.find((c) => c.id === user.companyId)?.name).toBe('Obi Bakeries')
    expect((await api.auth.getSession())?.user.id).toBe(user.id)
    expect(devLatestEmail('verify_email')?.email).toBe(user.email)
  })

  it('needs a company name only for company accounts', async () => {
    const result = await failure(api.auth.register({ ...company, companyName: '' }))
    expect(result?.fields?.companyName).toBeDefined()
    const individual = await api.auth.register({
      ...company,
      accountType: 'individual',
      companyName: '',
    })
    expect(individual.user.companyId).toBeNull()
  })

  it('puts a taken email on the email field', async () => {
    const result = await failure(api.auth.register({ ...company, email: 'adaeze@example.com' }))
    expect(result?.code).toBe('VALIDATION_ERROR')
    expect(result?.fields?.email).toMatch(/already exists/)
  })

  it('lets the new account sign in with its own password', async () => {
    await api.auth.register(company)
    await api.auth.signOut()
    const { user } = await api.auth.signIn({ email: company.email, password: company.password })
    expect(user.name).toBe('Amaka Obi')
  })
})

describe('email verification', () => {
  it('verifies once, then the link stops working', async () => {
    await api.auth.register(company)
    const token = devLatestEmail('verify_email')!.token
    expect((await api.auth.verifyEmail(token)).emailVerified).toBe(true)
    expect((await failure(api.auth.verifyEmail(token)))?.code).toBe('TOKEN_INVALID')
  })

  it('rate limits resending to one email a minute', async () => {
    await api.auth.register(company)
    expect((await failure(api.auth.resendVerification()))?.code).toBe('RATE_LIMITED')
  })
})

describe('password reset', () => {
  it('always succeeds, so it never reveals whether an account exists', async () => {
    await expect(
      api.auth.requestPasswordReset({ email: 'nobody@example.com' }),
    ).resolves.toBeUndefined()
    expect(devLatestEmail('reset_password')).toBeNull()
  })

  it('sets a new password and retires the link', async () => {
    await api.auth.requestPasswordReset({ email: 'adaeze@example.com' })
    const token = devLatestEmail('reset_password')!.token
    await api.auth.resetPassword({ token, password: 'newpassword42' })
    expect(
      (await failure(api.auth.signIn({ email: 'adaeze@example.com', password: 'Password123!' })))
        ?.code,
    ).toBe('UNAUTHENTICATED')
    await api.auth.signIn({ email: 'adaeze@example.com', password: 'newpassword42' })
    expect(
      (await failure(api.auth.resetPassword({ token, password: 'another42pass' })))?.code,
    ).toBe('TOKEN_INVALID')
  })
})
