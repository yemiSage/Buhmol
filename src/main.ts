import './assets/styles/main.css'

import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import { isApiError, toUserMessage } from './lib/errors'
import { router } from './router'
import { useToastStore } from './stores/toasts'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

/**
 * Last line of defence. Screens handle expected failures themselves (useQuery, useMutation).
 * Anything that reaches here is a bug or an unhandled rejection: log it and tell the person
 * something went wrong, without crashing the page.
 */
app.config.errorHandler = (error, _instance, info) => {
  console.error(`[app] ${info}`, error)
  useToastStore(pinia).error({
    title: 'Something went wrong',
    description: isApiError(error)
      ? toUserMessage(error)
      : 'Refresh the page if this keeps happening.',
  })
}

window.addEventListener('unhandledrejection', (event) => {
  console.error('[app] unhandled rejection', event.reason)
})

router.isReady().then(() => {
  sessionStorage.removeItem('buhmol.chunk-reload')
  app.mount('#app')
})
