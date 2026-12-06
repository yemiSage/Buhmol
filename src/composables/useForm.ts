import { computed, reactive, ref } from 'vue'
import type { z } from 'zod'

import { isApiError, toUserMessage, type ApiError } from '@/lib/errors'

/**
 * Form state with zod validation, plus server errors mapped onto fields.
 *
 *   const form = useForm(signInSchema, { email: '', password: '' })
 *   <BTextField v-model="form.values.email" :error="form.errors.email" @blur="form.touch('email')" />
 *   <form @submit.prevent="form.submit(async (values) => api.auth.signIn(values))">
 *
 * Rules (see INTERACTION_GUIDELINES.md, Forms):
 * - A field shows its error after it has been left once (blur), not while typing the first time.
 * - Submitting validates everything, shows all errors and focuses the first invalid field.
 * - Server VALIDATION_ERROR field messages appear on the matching fields.
 * - Submit buttons stay enabled. Errors explain what to fix instead.
 */
export function useForm<S extends z.ZodObject>(
  schema: S,
  initialValues: z.input<S>,
  options: {
    /**
     * The form-level message for an error, when the generic one would mislead. Sign-in uses the
     * server's "Email or password is incorrect." instead of "Your session has ended".
     */
    errorMessage?: (error: ApiError) => string | null
  } = {},
) {
  type Values = z.input<S>
  type Field = keyof Values & string

  const values = reactive(structuredClone(initialValues)) as Values
  const touched: Partial<Record<string, boolean>> = reactive({})
  const serverErrors = ref<Record<string, string>>({})
  const formError = ref<string | null>(null)
  const submitting = ref(false)
  const submitted = ref(false)

  const validation = computed(() => schema.safeParse(values))

  const allErrors = computed<Record<string, string>>(() => {
    const result: Record<string, string> = {}
    if (!validation.value.success) {
      for (const issue of validation.value.error.issues) {
        result[issue.path.join('.')] ??= issue.message
      }
    }
    return { ...result, ...serverErrors.value }
  })

  /** Errors the person should see right now. */
  const errors = computed<Partial<Record<Field, string>>>(() => {
    const visible: Partial<Record<Field, string>> = {}
    for (const [field, message] of Object.entries(allErrors.value)) {
      if (submitted.value || touched[field] || serverErrors.value[field]) {
        visible[field as Field] = message
      }
    }
    return visible
  })

  function touch(field: Field) {
    touched[field] = true
    if (serverErrors.value[field]) {
      const { [field]: _removed, ...rest } = serverErrors.value
      serverErrors.value = rest
    }
  }

  function focusFirstError() {
    const first = Object.keys(errors.value)[0]
    if (!first) return
    const el = document.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`)
    el?.focus()
  }

  async function submit(handler: (values: z.output<S>) => Promise<unknown>) {
    submitted.value = true
    formError.value = null
    serverErrors.value = {}
    const result = schema.safeParse(values)
    if (!result.success) {
      requestAnimationFrame(focusFirstError)
      return false
    }
    submitting.value = true
    try {
      await handler(result.data)
      return true
    } catch (caught) {
      const error = caught as ApiError
      if (error?.isValidation && Object.keys(error.fieldErrors).length) {
        serverErrors.value = error.fieldErrors
        requestAnimationFrame(focusFirstError)
      } else {
        formError.value =
          (isApiError(error) ? options.errorMessage?.(error) : null) ?? toUserMessage(error)
      }
      return false
    } finally {
      submitting.value = false
    }
  }

  function reset(next: Values = initialValues) {
    Object.assign(values, structuredClone(next))
    for (const key of Object.keys(touched)) delete touched[key]
    serverErrors.value = {}
    formError.value = null
    submitted.value = false
  }

  return {
    values,
    errors,
    formError,
    submitting,
    isValid: computed(() => validation.value.success),
    touch,
    submit,
    reset,
  }
}
