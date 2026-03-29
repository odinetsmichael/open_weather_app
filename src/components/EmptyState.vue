<script setup lang="ts">
import BaseButton from "./BaseButton.vue";

interface Props {
  title: string;
  description?: string;
  actionLabel?: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <div class="empty-state">
    <div v-if="$slots.icon" class="empty-state__icon" aria-hidden="true">
      <slot name="icon" />
    </div>

    <h3 class="empty-state__title">{{ title }}</h3>

    <p v-if="description" class="empty-state__description">
      {{ description }}
    </p>

    <div v-if="$slots.action || actionLabel" class="empty-state__action">
      <slot name="action">
        <BaseButton variant="primary" @click="emit('action')">
          {{ actionLabel }}
        </BaseButton>
      </slot>
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-12) var(--space-6);
  gap: var(--space-4);
}

.empty-state__icon {
  font-size: var(--font-size-2xl);
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state__title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.empty-state__description {
  font-size: var(--font-size-md);
  color: var(--color-text-muted);
  max-width: 360px;
  margin: 0;
}

.empty-state__action {
  margin-top: var(--space-2);
}
</style>
