<script setup lang="ts">
interface Props {
  variant?: "default" | "elevated" | "outlined";
  tag?: string;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "default",
  tag: "div",
});
</script>

<template>
  <component :is="tag" class="base-card" :class="`base-card--${variant}`">
    <div v-if="$slots.header" class="base-card__header">
      <slot name="header" />
    </div>

    <div class="base-card__body">
      <slot />
    </div>

    <div v-if="$slots.footer" class="base-card__footer">
      <slot name="footer" />
    </div>
  </component>
</template>

<style scoped>
.base-card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  overflow: hidden;
  height: 344px;
}

.base-card--default {
  box-shadow: var(--shadow-sm);
}

.base-card--elevated {
  box-shadow: var(--shadow-md);
}

.base-card--outlined {
  box-shadow: none;
  border: 1px solid var(--color-border);
}

.base-card__header {
  padding: var(--space-4) var(--space-4) var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.base-card__footer {
  padding: var(--space-3) var(--space-4) var(--space-4);
  border-top: 1px solid var(--color-border);
}
</style>
