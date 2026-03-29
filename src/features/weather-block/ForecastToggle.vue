<script setup lang="ts">
import { t } from "@/lib/i18n";
import type { ChartMode } from "@/lib/chart/types";

interface Props {
  modelValue: ChartMode;
  locale: string;
  isLoading: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: ChartMode];
}>();
</script>

<template>
  <div
    class="forecast-toggle"
    role="group"
    :aria-label="`${t('chart.toggle.today')} / ${t('chart.toggle.fiveDay')}`"
  >
    <button
      class="forecast-toggle__btn"
      :class="{ 'forecast-toggle__btn--active': modelValue === 'today' }"
      :aria-pressed="modelValue === 'today'"
      :aria-label="t('chart.aria.toggleToday')"
      :disabled="isLoading"
      :aria-disabled="isLoading"
      @click="emit('update:modelValue', 'today')"
      @keydown.enter.prevent="emit('update:modelValue', 'today')"
      @keydown.space.prevent="emit('update:modelValue', 'today')"
    >
      {{ t("chart.toggle.today") }}
    </button>
    <button
      class="forecast-toggle__btn"
      :class="{ 'forecast-toggle__btn--active': modelValue === '5day' }"
      :aria-pressed="modelValue === '5day'"
      :aria-label="t('chart.aria.toggleFiveDay')"
      :disabled="isLoading"
      :aria-disabled="isLoading"
      @click="emit('update:modelValue', '5day')"
      @keydown.enter.prevent="emit('update:modelValue', '5day')"
      @keydown.space.prevent="emit('update:modelValue', '5day')"
    >
      {{ t("chart.toggle.fiveDay") }}
    </button>
  </div>
</template>

<style scoped>
.forecast-toggle {
  display: flex;
  width: 100%;
  height: 40px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  overflow: hidden;
}

.forecast-toggle__btn {
  flex: 1;
  height: 100%;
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

.forecast-toggle__btn:not(:last-child) {
  border-right: 1px solid var(--color-border);
}

.forecast-toggle__btn--active {
  background: var(--color-primary);
  color: #ffffff;
}

.forecast-toggle__btn:not(.forecast-toggle__btn--active):hover {
  background: var(--color-primary-subtle);
  color: var(--color-primary);
}

.forecast-toggle__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.forecast-toggle__btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}
</style>
