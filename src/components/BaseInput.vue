<script setup lang="ts">
import { computed, nextTick, onMounted, useAttrs } from "vue";
import { useId } from "@/composables/useId";

interface Props {
  modelValue: string;
  label?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  error: "",
  disabled: false,
  clearable: false,
  clearLabel: "Clear",
});

defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  "update:modelValue": [value: string];
  clear: [];
}>();

const attrs = useAttrs();
const autoId = useId("input");
const computedId = computed(() => props.id ?? autoId);
const errorId = computed(() => `${computedId.value}-error`);
const hasError = computed(() => Boolean(props.error));
const showClear = computed(
  () => props.clearable && Boolean(props.modelValue) && !props.disabled,
);

onMounted(() => {
  if (!props.label && !attrs["aria-label"]) {
    console.warn(
      "[BaseInput] Input without a visible label must receive an aria-label attribute.",
    );
  }
});

function handleClear() {
  emit("update:modelValue", "");
  emit("clear");
  nextTick(() => {
    document.getElementById(computedId.value)?.focus();
  });
}
</script>

<template>
  <div
    class="base-input"
    :class="{
      'base-input--error': hasError,
      'base-input--disabled': disabled,
    }"
  >
    <label v-if="label" :for="computedId" class="base-input__label">
      {{ label }}
    </label>

    <div class="base-input__wrapper">
      <input
        v-bind="$attrs"
        :id="computedId"
        class="base-input__field"
        :class="{ 'base-input__field--clearable': showClear }"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-invalid="hasError ? 'true' : undefined"
        :aria-describedby="hasError ? errorId : undefined"
        @input="
          emit('update:modelValue', ($event.target as HTMLInputElement).value)
        "
      />

      <button
        v-if="showClear"
        type="button"
        class="base-input__clear"
        :aria-label="clearLabel"
        @click="handleClear"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 4L12 12M12 4L4 12"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>

    <p v-if="hasError" :id="errorId" class="base-input__error" role="alert">
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.base-input {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.base-input__label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text);
}

.base-input__wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.base-input__field {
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
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
  outline: none;
}

.base-input__field:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-subtle);
}

.base-input__field--clearable {
  padding-right: var(--space-8);
}

.base-input--error .base-input__field {
  border-color: var(--color-error);
}

.base-input--error .base-input__field:focus {
  box-shadow: 0 0 0 3px var(--color-error-subtle);
}

.base-input--disabled .base-input__field {
  opacity: var(--opacity-disabled);
  cursor: not-allowed;
  background: var(--color-bg);
}

.base-input__clear {
  position: absolute;
  right: var(--space-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.base-input__clear:hover {
  color: var(--color-text);
  background-color: var(--color-primary-subtle);
}

.base-input__error {
  font-size: var(--font-size-sm);
  color: var(--color-error);
  margin: 0;
}
</style>
