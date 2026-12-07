<script setup lang="ts">
import { BIcon } from '@/components/ui'
defineProps<{ steps: string[]; disabled?: boolean }>()
const current = defineModel<number>({ required: true })
</script>

<template>
  <ol class="booking-stepper" aria-label="Booking progress">
    <li
      v-for="(label, index) in steps"
      :key="label"
      :class="[
        'stepper-item',
        index + 1 < current && 'step-complete',
        index + 1 === current && 'step-current',
      ]"
    >
      <button
        type="button"
        class="stepper-button"
        :disabled="disabled || index + 1 > current"
        :aria-current="index + 1 === current ? 'step' : undefined"
        :aria-label="`${index + 1}. ${label}${index + 1 < current ? ', completed' : ''}`"
        @click="current = index + 1"
      >
        <span class="stepper-circle" aria-hidden="true"
          ><BIcon v-if="index + 1 < current" name="success" :size="20" variant="bold" /><span
            v-else
            >{{ index + 1 }}</span
          ></span
        >
        <span class="stepper-label">{{ label }}</span>
        <span class="stepper-state">{{
          index + 1 < current ? 'Completed' : index + 1 === current ? 'In progress' : 'Upcoming'
        }}</span>
      </button>
    </li>
  </ol>
</template>

<style scoped>
.booking-stepper {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 0;
  border: 0;
  border-radius: 0;
  background: var(--ds-surface);
}
.stepper-item {
  position: relative;
  min-width: 0;
}
.stepper-item:not(:last-child)::after {
  position: absolute;
  z-index: 0;
  top: 19px;
  left: calc(50% + 24px);
  right: calc(-50% + 24px);
  height: 2px;
  background: var(--ds-border);
  content: '';
}
.stepper-item.step-complete::after {
  background: var(--ds-background-accent-green-bolder);
}
.stepper-button {
  position: relative;
  z-index: 1;
  display: flex;
  width: 100%;
  flex-direction: column;
  align-items: center;
  border-radius: 8px;
  text-align: center;
}
.stepper-button:focus-visible {
  outline: 2px solid var(--ds-border-focused);
  outline-offset: 4px;
}
.stepper-button:disabled {
  cursor: default;
}
.stepper-circle {
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border: 1px solid var(--ds-border);
  border-radius: 50%;
  background: var(--ds-surface);
  color: var(--ds-text-subtlest);
  font-size: 14px;
  font-weight: 600;
}
.step-current .stepper-circle,
.step-complete .stepper-circle {
  border-color: var(--ds-background-accent-green-bolder);
  background: var(--ds-background-accent-green-bolder);
  color: var(--ds-text-inverse);
}
.stepper-label {
  margin-top: 12px;
  padding: 0 4px;
  color: var(--ds-text-subtle);
  font-size: 12px;
  line-height: 1.4;
}
.step-current .stepper-label {
  color: var(--ds-text);
  font-weight: 600;
}
.stepper-state {
  margin-top: 4px;
  color: var(--ds-text-subtlest);
  font-size: 11px;
}
@media (max-width: 39.99rem) {
  .booking-stepper {
    padding: 0;
  }
  .stepper-state {
    display: none;
  }
  .stepper-label {
    font-size: 10px;
  }
}
</style>
