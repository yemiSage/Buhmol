import { createRouter, createWebHistory } from 'vue-router'

import { installGuards } from './guards'
import { routes } from './routes'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, saved) {
    // Opening, switching or closing the auth overlay keeps the home page where it was.
    const overHome = (route: typeof to) => route.name === 'home' || route.meta.overlay
    if (from.matched.length && overHome(to) && overHome(from) && !to.hash) return false
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 80, behavior: 'smooth' }
    return { top: 0 }
  },
})

installGuards(router)
