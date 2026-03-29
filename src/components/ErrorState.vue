<script setup lang="ts">
import BaseButton from "./BaseButton.vue";

interface Props {
  message: string;
  retryLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  retryLabel: "Try again",
});

const emit = defineEmits<{
  retry: [];
}>();
</script>

<template>
  <div class="error-state" role="alert">
    <div class="error-state__icon" aria-hidden="true">
      <slot name="icon">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 8L44 40H4L24 8Z"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
          <path
            d="M24 20V28"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <circle cx="24" cy="34" r="1.5" fill="currentColor" />
        </svg>
      </slot>
    </div>

    <p class="error-state__message">{{ message }}</p>

    <BaseButton
      v-if="retryLabel"
      variant="primary"
      class="error-state__retry"
      @click="emit('retry')"
    >
      {{ retryLabel }}
    </BaseButton>
  </div>
</template>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-12) var(--space-6);
  gap: var(--space-4);
}

.error-state__icon {
  color: var(--color-error);
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-state__message {
  font-size: var(--font-size-md);
  color: var(--color-text);
  max-width: 400px;
  margin: 0;
}

.error-state__retry {
  margin-top: var(--space-2);
}
</style>
