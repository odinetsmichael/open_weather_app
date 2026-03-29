<script setup lang="ts">
import { onMounted, useSlots } from "vue";

interface Props {
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  iconPosition?: "left" | "right";
  ariaLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: "button",
  variant: "primary",
  size: "md",
  loading: false,
  disabled: false,
  iconPosition: "left",
});

defineOptions({ inheritAttrs: false });

const slots = useSlots();

onMounted(() => {
  if (!slots.default && !props.ariaLabel) {
    console.warn(
      "[BaseButton] Icon-only button must receive an ariaLabel prop.",
    );
  }
});
</script>

<template>
  <button
    class="base-button"
    :class="[
      `base-button--${variant}`,
      `base-button--${size}`,
      { 'base-button--loading': loading },
      { 'base-button--disabled': disabled },
    ]"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
    :aria-label="ariaLabel"
    v-bind="$attrs"
  >
    <span
      v-if="$slots.icon && iconPosition === 'left'"
      class="base-button__icon base-button__icon--left"
      aria-hidden="true"
    >
      <slot name="icon" />
    </span>

    <span v-if="loading" class="base-button__spinner" aria-hidden="true">
      <svg
        class="base-button__spinner-svg"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-dasharray="31.416"
          stroke-dashoffset="10"
        />
      </svg>
    </span>

    <span
      class="base-button__label"
      :class="{ 'base-button__label--hidden': loading }"
    >
      <slot />
    </span>

    <span
      v-if="$slots['icon-right'] || ($slots.icon && iconPosition === 'right')"
      class="base-button__icon base-button__icon--right"
      aria-hidden="true"
    >
      <slot name="icon-right" />
      <slot v-if="iconPosition === 'right'" name="icon" />
    </span>
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  font-family: var(--font-sans);
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  min-width: 40px;
  min-height: 40px;
  position: relative;
  transition:
    background-color 0.15s ease,
    opacity 0.15s ease;
}

.base-button--primary {
  background: var(--color-primary);
  color: var(--color-surface);
}

.base-button--primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.base-button--primary:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.base-button--secondary {
  background: var(--color-surface);
  color: var(--color-primary);
  border: 1px solid var(--color-primary);
}

.base-button--secondary:hover:not(:disabled) {
  background: var(--color-primary-subtle);
}

.base-button--secondary:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.base-button--ghost {
  background: transparent;
  color: var(--color-primary);
}

.base-button--ghost:hover:not(:disabled) {
  background: var(--color-primary-subtle);
}

.base-button--ghost:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.base-button--danger {
  background: var(--color-error);
  color: var(--color-surface);
}

.base-button--danger:hover:not(:disabled) {
  opacity: 0.9;
}

.base-button--danger:focus-visible {
  outline: 2px solid var(--color-error);
  outline-offset: 2px;
}

.base-button--sm {
  padding: var(--space-2) var(--space-3);
  font-size: var(--font-size-sm);
}

.base-button--md {
  padding: var(--space-3) var(--space-4);
  font-size: var(--font-size-md);
}

.base-button--lg {
  padding: var(--space-4) var(--space-6);
  font-size: var(--font-size-lg);
}

.base-button--loading {
  cursor: wait;
}

.base-button--disabled,
.base-button:disabled {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
}

.base-button__label--hidden {
  visibility: hidden;
}

.base-button__icon {
  display: inline-flex;
  width: 1.25em;
  height: 1.25em;
  flex-shrink: 0;
}

.base-button__spinner {
  position: absolute;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.base-button__spinner-svg {
  width: 1.25em;
  height: 1.25em;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .base-button__spinner-svg {
    animation: none;
  }
}
</style>
