<script setup lang="ts">
interface Props {
  size?: "sm" | "md" | "lg";
  overlay?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<Props>(), {
  size: "md",
  overlay: false,
  label: "Loading",
});
</script>

<template>
  <div
    class="base-loader"
    :class="[`base-loader--${size}`, { 'base-loader--overlay': overlay }]"
    role="status"
    :aria-label="label"
  >
    <svg
      class="base-loader__svg"
      viewBox="0 0 50 50"
      fill="none"
      aria-hidden="true"
    >
      <circle
        class="base-loader__track"
        cx="25"
        cy="25"
        r="20"
        stroke-width="4"
      />
      <circle
        class="base-loader__arc"
        cx="25"
        cy="25"
        r="20"
        stroke-width="4"
        stroke-linecap="round"
        stroke-dasharray="80 45"
        stroke-dashoffset="0"
      />
    </svg>
    <span class="sr-only">{{ label }}</span>
  </div>
</template>

<style scoped>
.base-loader {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.base-loader--sm .base-loader__svg {
  width: var(--space-4);
  height: var(--space-4);
}

.base-loader--md .base-loader__svg {
  width: var(--space-8);
  height: var(--space-8);
}

.base-loader--lg .base-loader__svg {
  width: var(--space-12);
  height: var(--space-12);
}

.base-loader--overlay {
  position: absolute;
  inset: 0;
  background: var(--color-overlay-bg);
  z-index: var(--z-overlay);
  pointer-events: all;
}

.base-loader__track {
  stroke: var(--color-border);
}

.base-loader__arc {
  stroke: var(--color-primary);
  transform-origin: center;
  animation: loader-spin 0.8s linear infinite;
}

@keyframes loader-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .base-loader__arc {
    animation: none;
    stroke-dasharray: 60 65;
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
