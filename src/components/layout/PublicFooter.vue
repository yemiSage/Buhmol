<script setup lang="ts">
import { RouterLink } from 'vue-router'

import { usePlannedRoute } from '@/composables/usePlannedRoute'
import {
  footerColumns,
  SITE_CONTACT,
  SITE_NAME,
  SITE_TAGLINE,
  type FooterLink,
} from '@/layouts/public/site'

import BrandLogo from './BrandLogo.vue'
import BrandMark from './BrandMark.vue'

const planned = usePlannedRoute()
const destination = (link: FooterLink) =>
  'to' in link ? link.to : planned(link.path, link.fallback)
const year = new Date().getFullYear()
</script>

<template>
  <footer class="relative overflow-hidden border-t border-canvas bg-canvas">
    <!-- Watermark: the mark, very large and faint, bleeding off the right edge. -->
    <BrandMark
      :size="420"
      plain
      class="pointer-events-none absolute -right-20 -bottom-44 hidden text-default opacity-5 lg:block"
    />

    <div class="ds-container relative pt-16 pb-8">
      <div class="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
        <div class="lg:col-span-2">
          <RouterLink to="/" class="inline-flex rounded-md" aria-label="Buhmol Media, home">
            <BrandLogo />
          </RouterLink>
          <p class="mt-4 max-w-xs text-body text-subtle">{{ SITE_TAGLINE }}</p>
          <ul
            v-if="SITE_CONTACT.email || SITE_CONTACT.phone"
            class="mt-6 space-y-2 text-body text-subtle"
          >
            <li v-if="SITE_CONTACT.email">
              <a :href="`mailto:${SITE_CONTACT.email}`" class="hover:text-default">
                {{ SITE_CONTACT.email }}
              </a>
            </li>
            <li v-if="SITE_CONTACT.phone">
              <a :href="`tel:${SITE_CONTACT.phone.replace(/\s/g, '')}`" class="hover:text-default">
                {{ SITE_CONTACT.phone }}
              </a>
            </li>
          </ul>
        </div>

        <nav
          v-for="column in footerColumns"
          :key="column.title"
          :aria-label="column.title"
          class="text-body"
        >
          <h2 class="text-heading-xs text-default">{{ column.title }}</h2>
          <ul class="mt-4 space-y-3">
            <li v-for="link in column.links" :key="link.label">
              <RouterLink
                :to="destination(link)"
                class="rounded-xs text-subtle transition-colors duration-150 hover:text-default"
              >
                {{ link.label }}
              </RouterLink>
            </li>
          </ul>
        </nav>
      </div>

      <div
        class="mt-16 flex flex-col gap-4 border-t border-canvas pt-6 text-body-sm text-subtlest md:flex-row md:items-start md:justify-between"
      >
        <p>© {{ year }} {{ SITE_NAME }}. Lagos, Nigeria.</p>
        <p class="max-w-xl md:text-center">
          Prices are set per location and can change. The total for your dates is confirmed before
          you pay, and every ad is screened before it plays.
        </p>
        <ul class="flex gap-4">
          <li>
            <RouterLink :to="planned('/privacy')" class="hover:text-default">Privacy</RouterLink>
          </li>
          <li>
            <RouterLink :to="planned('/terms')" class="hover:text-default">Terms</RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>
