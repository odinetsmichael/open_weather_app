<script setup lang="ts">
export interface Tab {
  id: string;
  label: string;
}

const props = defineProps<{
  tabs: Tab[];
  modelValue: string;
  ariaLabel?: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

function selectTab(id: string) {
  emit("update:modelValue", id);
}

function onKeydown(event: KeyboardEvent, index: number) {
  let next = index;
  if (event.key === "ArrowRight") {
    next = (index + 1) % props.tabs.length;
  } else if (event.key === "ArrowLeft") {
    next = (index - 1 + props.tabs.length) % props.tabs.length;
  } else {
    return;
  }
  event.preventDefault();
  const tab = props.tabs[next];
  if (tab) {
    selectTab(tab.id);
    const el = document.querySelector<HTMLButtonElement>(
      `[data-tab-id="${tab.id}"]`,
    );
    el?.focus();
  }
}
</script>

<template>
  <div
    class="app-tabs"
    role="tablist"
    :aria-label="ariaLabel ?? 'Navigation tabs'"
  >
    <button
      v-for="(tab, index) in tabs"
      :key="tab.id"
      role="tab"
      :data-tab-id="tab.id"
      :aria-selected="modelValue === tab.id"
      :aria-controls="`tabpanel-${tab.id}`"
      :id="`tab-${tab.id}`"
      class="app-tabs__tab"
      :class="{ 'app-tabs__tab--active': modelValue === tab.id }"
      :tabindex="modelValue === tab.id ? 0 : -1"
      @click="selectTab(tab.id)"
      @keydown="onKeydown($event, index)"
    >
      {{ tab.label }}
    </button>
  </div>
</template>

<style scoped>
.app-tabs {
  display: flex;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.app-tabs__tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: var(--space-3) var(--space-6);
  font-size: var(--font-size-md);
  font-weight: 400;
  color: var(--color-text-muted);
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  cursor: pointer;
  transition:
    color 0.15s,
    border-color 0.15s;
  white-space: nowrap;
}

.app-tabs__tab--active {
  color: var(--color-primary);
  font-weight: 700;
  border-bottom-color: var(--color-primary);
}

.app-tabs__tab:not(.app-tabs__tab--active):hover {
  color: var(--color-text);
}

.app-tabs__tab:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}

@media (max-width: 479px) {
  .app-tabs__tab {
    flex: 1;
    padding: var(--space-3) var(--space-2);
  }
}
</style>
