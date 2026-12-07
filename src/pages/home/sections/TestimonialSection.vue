<script setup lang="ts">
import { computed, ref } from 'vue'
import { BAvatar, BIcon, BIconButton } from '@/components/ui'

/** Illustrative story from the existing mock customer. Replace with approved customer feedback before launch. */
const stories = [
  {
    quote: 'Seeing the booking move from review to live took the guesswork out of it.',
    detail:
      'We booked two slots on Admiralty Way on a Tuesday night and our ad was approved two days later.',
    name: 'Tunde Bakare',
    role: 'Owner, Kola Foods',
  },
]
const active = ref(0)
const story = computed(() => stories[active.value]!)
function move(direction: number) {
  active.value = (active.value + direction + stories.length) % stories.length
}
</script>

<template>
  <section aria-labelledby="testimonials-title" class="bg-accent-green-bolder py-24">
    <div class="ds-container">
      <div class="testimonial-panel">
        <div class="testimonial-intro">
          <div>
            <p class="flex items-center gap-2 text-body-sm text-default">
              <span
                class="size-2 rounded-full bg-accent-green-bolder"
                aria-hidden="true"
              />Advertiser stories
            </p>
            <h2
              id="testimonials-title"
              class="mt-4 max-w-64 text-heading-md font-normal! leading-relaxed! text-subtle"
            >
              The people behind the campaigns. Their stories, in their own words.
            </h2>
          </div>
          <div class="mt-10 flex items-center gap-3 lg:mt-0">
            <BIconButton
              icon="arrowLeft"
              label="Previous testimonial"
              :disabled="stories.length < 2"
              class="rounded-full! bg-surface"
              @click="move(-1)"
            />
            <BIconButton
              icon="arrowRight"
              label="Next testimonial"
              :disabled="stories.length < 2"
              class="rounded-full! bg-surface"
              @click="move(1)"
            />
            <span class="ml-2 text-body-sm text-subtlest tabular-nums"
              >{{ String(active + 1).padStart(2, '0') }} /
              {{ String(stories.length).padStart(2, '0') }}</span
            >
          </div>
        </div>
        <figure class="testimonial-story" aria-live="polite" aria-atomic="true">
          <BIcon name="quote" variant="bold" :size="32" class="testimonial-quote-mark" />
          <blockquote
            class="text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.15] font-normal tracking-[-0.045em] text-pretty text-default"
          >
            {{ story.quote }}
          </blockquote>
          <p class="mt-7 max-w-xl text-body-lg text-pretty text-subtle">{{ story.detail }}</p>
          <figcaption class="mt-12 flex items-center gap-3 lg:mt-16">
            <BAvatar :name="story.name" :size="40" />
            <div>
              <p class="text-body font-medium text-default">{{ story.name }}</p>
              <p class="mt-1 text-body-sm text-subtle">{{ story.role }}</p>
              <p class="mt-1 text-body-sm text-subtlest">Sample customer story</p>
            </div>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.testimonial-panel {
  display: grid;
  gap: 48px;
  padding: 40px 24px;
  background: var(--ds-surface-sunken);
}
.testimonial-intro {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.testimonial-story {
  position: relative;
  padding-top: 40px;
}
.testimonial-quote-mark {
  position: absolute;
  top: 0;
  left: 0;
  color: var(--ds-text-disabled);
}
@media (min-width: 64rem) {
  .testimonial-panel {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: 80px;
    padding: 72px 64px;
  }
  .testimonial-story {
    padding-top: 0;
    padding-left: 56px;
  }
  .testimonial-quote-mark {
    top: 0;
  }
}
</style>
