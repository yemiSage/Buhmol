<script setup lang="ts">
import { computed } from 'vue'

import { useQuery } from '@/composables/useQuery'
import { api } from '@/services'

import CtaSection from './home/sections/CtaSection.vue'
import FaqSection from './home/sections/FaqSection.vue'
import FeaturesSection from './home/sections/FeaturesSection.vue'
import HeroSection from './home/sections/HeroSection.vue'
import HowItWorksSection from './home/sections/HowItWorksSection.vue'
import LocationsSection from './home/sections/LocationsSection.vue'
import PricingSection from './home/sections/PricingSection.vue'
import TestimonialSection from './home/sections/TestimonialSection.vue'
import WhySection from './home/sections/WhySection.vue'

/**
 * Home page (BC-01). Locations load once here and feed the hero, the locations cards, pricing and
 * the closing call to action. Each section shows its own loading and error state.
 */
const locationsQuery = useQuery(() => api.locations.list({ pageSize: 50 }))
const locations = computed(() => locationsQuery.data.value?.items ?? null)
</script>

<template>
  <HeroSection :locations="locations" />
  <WhySection />
  <HowItWorksSection />
  <FeaturesSection />
  <LocationsSection
    :locations="locations"
    :status="locationsQuery.status.value"
    :error="locationsQuery.error.value"
    @retry="locationsQuery.refresh"
  />
  <TestimonialSection />
  <PricingSection
    :locations="locations"
    :locations-status="locationsQuery.status.value"
    :locations-error="locationsQuery.error.value"
    @retry-locations="locationsQuery.refresh"
  />
  <FaqSection />
  <CtaSection :locations="locations" />
</template>
