<script setup lang="ts">
import { t } from "@/lib/i18n";
import type { DayNightMode } from "@/lib/storage/types";

interface Props {
  modelValue: DayNightMode;
  locale: string;
  isLoading: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: DayNightMode];
}>();
</script>

<template>
  <div
    class="daynight-toggle"
    role="radiogroup"
    :aria-label="t('chart.aria.dayNight')"
  >
    <button
      class="daynight-toggle__btn"
      :class="{ 'daynight-toggle__btn--active': modelValue === 'day' }"
      role="radio"
      :aria-checked="modelValue === 'day'"
      :aria-label="t('chart.aria.toggleDay')"
      :disabled="isLoading"
      :aria-disabled="isLoading"
      @click="emit('update:modelValue', 'day')"
      @keydown.enter.prevent="emit('update:modelValue', 'day')"
      @keydown.space.prevent="emit('update:modelValue', 'day')"
    >
      <svg
        v-once
        aria-hidden="true"
        focusable="false"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      >
        <circle cx="8" cy="8" r="2.5" fill="currentColor" stroke="none" />
        <line x1="8" y1="1" x2="8" y2="3.5" />
        <line x1="8" y1="12.5" x2="8" y2="15" />
        <line x1="1" y1="8" x2="3.5" y2="8" />
        <line x1="12.5" y1="8" x2="15" y2="8" />
        <line x1="3.05" y1="3.05" x2="4.81" y2="4.81" />
        <line x1="11.19" y1="11.19" x2="12.95" y2="12.95" />
        <line x1="3.05" y1="12.95" x2="4.81" y2="11.19" />
        <line x1="11.19" y1="4.81" x2="12.95" y2="3.05" />
      </svg>
      <span>{{ t("chart.dayLabel") }}</span>
    </button>
    <button
      class="daynight-toggle__btn"
      :class="{ 'daynight-toggle__btn--active': modelValue === 'night' }"
      role="radio"
      :aria-checked="modelValue === 'night'"
      :aria-label="t('chart.aria.toggleNight')"
      :disabled="isLoading"
      :aria-disabled="isLoading"
      @click="emit('update:modelValue', 'night')"
      @keydown.enter.prevent="emit('update:modelValue', 'night')"
      @keydown.space.prevent="emit('update:modelValue', 'night')"
    >
      <svg
        v-once
        aria-hidden="true"
        focusable="false"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
      >
        <path d="M13.5 10.5A6 6 0 0 1 5.5 2.5a6 6 0 1 0 8 8z" />
      </svg>
      {{ t("chart.nightLabel") }}
    </button>
  </div>
</template>

<style scoped>
.daynight-toggle {
  display: flex;
  width: 100%;
  height: 40px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  overflow: hidden;
}

.daynight-toggle__btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-xs);
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
  padding: 0 var(--space-sm);
}

.daynight-toggle__btn:not(:last-child) {
  border-right: 1px solid var(--color-border);
}

.daynight-toggle__btn--active {
  background: var(--color-primary);
  color: #ffffff;
}

.daynight-toggle__btn:not(.daynight-toggle__btn--active):hover {
  background: var(--color-primary-subtle);
  color: var(--color-primary);
}

.daynight-toggle__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.daynight-toggle__btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -3px;
}
</style>
