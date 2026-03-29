<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useId } from "@/composables/useId";
import type { GeoCity } from "@/services/openweather/types";
import BaseLoader from "./BaseLoader.vue";

interface Props {
  modelValue: string;
  suggestions?: GeoCity[];
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  placeholder?: string;
  label?: string;
  loadingLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  suggestions: () => [],
  loading: false,
  error: "",
  emptyMessage: "No cities found",
  loadingLabel: "Loading\u2026",
});

const emit = defineEmits<{
  "update:modelValue": [value: string];
  select: [city: GeoCity];
  search: [query: string];
  closed: [];
}>();

const id = useId("autocomplete");
const listboxId = computed(() => `${id}-listbox`);
const optionId = (index: number) => `${id}-option-${index}`;

const containerRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const activeIndex = ref(-1);

const showDropdown = computed(
  () =>
    isOpen.value &&
    (props.loading ||
      props.suggestions.length > 0 ||
      Boolean(props.error) ||
      (Boolean(props.modelValue) && !props.loading)),
);

const activeDescendant = computed(() =>
  activeIndex.value >= 0 ? optionId(activeIndex.value) : undefined,
);

watch(
  () => props.suggestions,
  () => {
    activeIndex.value = -1;
  },
);

function handleInput(event: Event) {
  const value = (event.target as HTMLInputElement).value;
  emit("update:modelValue", value);
  emit("search", value);
  isOpen.value = true;
  activeIndex.value = -1;
}

function handleFocus() {
  if (props.suggestions.length > 0 || props.modelValue) isOpen.value = true;
}

function handleKeydown(event: KeyboardEvent) {
  if (!showDropdown.value) return;
  switch (event.key) {
    case "ArrowDown":
      event.preventDefault();
      if (props.suggestions.length > 0) {
        activeIndex.value = (activeIndex.value + 1) % props.suggestions.length;
      }
      break;
    case "ArrowUp":
      event.preventDefault();
      if (props.suggestions.length > 0) {
        activeIndex.value =
          activeIndex.value <= 0
            ? props.suggestions.length - 1
            : activeIndex.value - 1;
      }
      break;
    case "Enter":
      event.preventDefault();
      if (activeIndex.value >= 0 && props.suggestions[activeIndex.value]) {
        selectCity(props.suggestions[activeIndex.value]);
      }
      break;
    case "Escape":
      event.stopPropagation();
      closeDropdown();
      emit("closed");
      break;
    case "Tab":
      closeDropdown();
      break;
  }
}

function selectCity(city: GeoCity) {
  emit("select", city);
  emit("update:modelValue", city.name);
  closeDropdown();
}

function closeDropdown() {
  isOpen.value = false;
  activeIndex.value = -1;
}

function handleOutsideClick(event: MouseEvent) {
  if (!containerRef.value?.contains(event.target as Node)) closeDropdown();
}

onMounted(() => document.addEventListener("click", handleOutsideClick));
onUnmounted(() => document.removeEventListener("click", handleOutsideClick));
</script>

<template>
  <div class="autocomplete" ref="containerRef">
    <label v-if="label" :for="id" class="autocomplete__label">{{
      label
    }}</label>

    <div class="autocomplete__input-wrapper">
      <input
        :id="id"
        class="autocomplete__input"
        type="text"
        :value="modelValue"
        :placeholder="placeholder"
        role="combobox"
        aria-haspopup="listbox"
        aria-autocomplete="list"
        :aria-expanded="showDropdown ? 'true' : 'false'"
        :aria-controls="listboxId"
        :aria-activedescendant="activeDescendant"
        :aria-busy="loading ? 'true' : undefined"
        autocomplete="off"
        @input="handleInput"
        @keydown="handleKeydown"
        @focus="handleFocus"
      />
    </div>

    <div
      v-if="showDropdown"
      :id="listboxId"
      class="autocomplete__dropdown"
      role="listbox"
      :aria-label="label ?? 'City suggestions'"
    >
      <div v-if="loading" class="autocomplete__loading" aria-busy="true">
        <BaseLoader size="sm" :label="loadingLabel" />
      </div>

      <div v-else-if="error" class="autocomplete__error" role="alert">
        {{ error }}
      </div>

      <div
        v-else-if="suggestions.length === 0 && modelValue.length >= 2"
        class="autocomplete__empty"
        role="status"
      >
        {{ emptyMessage }}
      </div>

      <template v-else>
        <div
          v-for="(city, index) in suggestions"
          :key="`${city.lat}-${city.lon}`"
          :id="optionId(index)"
          class="autocomplete__option"
          :class="{ 'autocomplete__option--active': activeIndex === index }"
          role="option"
          :aria-selected="activeIndex === index ? 'true' : 'false'"
          @click="selectCity(city)"
          @mouseenter="activeIndex = index"
        >
          <slot name="option" :suggestion="city" :index="index">
            <span class="autocomplete__option-name">{{ city.name }}</span>
            <span class="autocomplete__option-meta">
              {{ city.state ? `${city.state}, ` : "" }}{{ city.country }}
            </span>
          </slot>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.autocomplete {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.autocomplete__label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text);
}

.autocomplete__input-wrapper {
  display: flex;
  align-items: center;
}

.autocomplete__input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-md);
  font-family: var(--font-sans);
  color: var(--color-text);
  background: var(--color-surface);
  min-height: 44px;
  box-sizing: border-box;
  outline: none;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.autocomplete__input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-subtle);
}

.autocomplete__dropdown {
  position: absolute;
  top: calc(100% + var(--space-1));
  left: 0;
  right: 0;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  z-index: var(--z-overlay);
  max-height: 240px;
  overflow-y: auto;
}

.autocomplete__option {
  display: flex;
  flex-direction: column;
  padding: var(--space-3) var(--space-4);
  cursor: pointer;
  min-height: 44px;
  justify-content: center;
  transition: background-color 0.1s ease;
}

.autocomplete__option:hover,
.autocomplete__option--active {
  background-color: var(--color-primary-subtle);
}

.autocomplete__option-name {
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--color-text);
}

.autocomplete__option-meta {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.autocomplete__loading,
.autocomplete__empty {
  padding: var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.autocomplete__error {
  padding: var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  color: var(--color-error);
}
</style>
