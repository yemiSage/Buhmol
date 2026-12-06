import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { useForm } from '@/composables/useForm'
import { apiError } from '@/lib/errors'

const schema = z.object({
  email: z.email('Enter a valid email'),
  name: z.string().min(2, 'Enter your name'),
})

describe('useForm', () => {
  it('hides errors until a field is left', () => {
    const form = useForm(schema, { email: '', name: '' })
    expect(form.isValid.value).toBe(false)
    expect(form.errors.value).toEqual({})
    form.touch('email')
    expect(form.errors.value).toEqual({ email: 'Enter a valid email' })
  })

  it('shows every error on submit and skips the handler', async () => {
    const form = useForm(schema, { email: '', name: '' })
    let called = false
    const ok = await form.submit(async () => {
      called = true
    })
    expect(ok).toBe(false)
    expect(called).toBe(false)
    expect(Object.keys(form.errors.value).sort()).toEqual(['email', 'name'])
  })

  it('maps server field errors onto fields', async () => {
    const form = useForm(schema, { email: 'taken@example.com', name: 'Ada' })
    const ok = await form.submit(async () => {
      throw apiError('VALIDATION_ERROR', 'Check the fields', { email: 'Email already in use' })
    })
    expect(ok).toBe(false)
    expect(form.errors.value.email).toBe('Email already in use')
    expect(form.formError.value).toBeNull()
  })

  it('shows other failures as a form-level message', async () => {
    const form = useForm(schema, { email: 'ada@example.com', name: 'Ada' })
    await form.submit(async () => {
      throw apiError('NETWORK_ERROR', 'offline')
    })
    expect(form.formError.value).toBeTruthy()
    expect(form.submitting.value).toBe(false)
  })

  it('resets values and errors', async () => {
    const form = useForm(schema, { email: '', name: '' })
    form.values.email = 'x'
    await form.submit(async () => {})
    form.reset()
    expect(form.values.email).toBe('')
    expect(form.errors.value).toEqual({})
  })
})
