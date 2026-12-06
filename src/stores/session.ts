import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { api, type RegisterInput, type SignInInput } from '@/services'
import type { User, UserRole } from '@/types/domain'

/**
 * Who is signed in. The only piece of server data kept in a global store, because the router,
 * header and every permission check need it. Everything else is fetched by the screen that shows it.
 */
export const useSessionStore = defineStore('session', () => {
  const user = ref<User | null>(null)
  /** False until the first session check finishes. Route guards wait for it. */
  const ready = ref(false)
  let pending: Promise<void> | null = null

  const isSignedIn = computed(() => user.value !== null)
  const isStaff = computed(() => user.value?.role === 'admin' || user.value?.role === 'super_admin')

  function hasRole(...roles: UserRole[]) {
    return user.value !== null && roles.includes(user.value.role)
  }

  /** Loads the session once. Safe to call from every guard. */
  function ensureLoaded(): Promise<void> {
    if (ready.value) return Promise.resolve()
    pending ??= api.auth
      .getSession()
      .then((session) => {
        user.value = session?.user ?? null
      })
      .catch(() => {
        // A failed check means "visitor", never a crash. Protected routes will ask to sign in.
        user.value = null
      })
      .finally(() => {
        ready.value = true
        pending = null
      })
    return pending
  }

  async function signIn(input: SignInInput) {
    const session = await api.auth.signIn(input)
    user.value = session.user
    return session.user
  }

  async function register(input: RegisterInput) {
    const session = await api.auth.register(input)
    user.value = session.user
    return session.user
  }

  /** Takes a fresher copy of the signed-in user, e.g. after they confirm their email. */
  function updateUser(next: User) {
    if (user.value?.id === next.id) user.value = next
  }

  async function signOut() {
    try {
      await api.auth.signOut()
    } finally {
      user.value = null
    }
  }

  /** Re-reads the session, e.g. after the dev panel switches accounts. */
  async function refresh() {
    ready.value = false
    await ensureLoaded()
  }

  return {
    user,
    ready,
    isSignedIn,
    isStaff,
    hasRole,
    ensureLoaded,
    signIn,
    register,
    updateUser,
    signOut,
    refresh,
  }
})
