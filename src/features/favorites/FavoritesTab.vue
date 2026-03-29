<script setup lang="ts">
import { ref, onUnmounted, nextTick } from "vue";
import { useFavorites } from "@/composables/useFavorites";
import { t } from "@/lib/i18n";
import type { GeoCity } from "@/services/openweather/types";

interface Props {
  locale: string;
  activeBlocks: GeoCity[];
  onOpenInWeather: (city: GeoCity) => void;
  tabButtonRef: HTMLButtonElement | null;
}

const props = defineProps<Props>();

const { favorites, removeFavorite } = useFavorites();
const openBtnRefs = ref<HTMLButtonElement[]>([]);
const openLimitVisible = ref(false);
let openLimitTimer: ReturnType<typeof setTimeout> | null = null;

const round = (n: number) => Math.round(n * 10000) / 10000;

function handleOpen(city: GeoCity): void {
  const alreadyOpen = props.activeBlocks.some(
    (b) => round(b.lat) === round(city.lat) && round(b.lon) === round(city.lon),
  );
  if (!alreadyOpen && props.activeBlocks.length >= 5) {
    openLimitVisible.value = true;
    if (openLimitTimer) clearTimeout(openLimitTimer);
    openLimitTimer = setTimeout(() => {
      openLimitVisible.value = false;
    }, 3000);
    return;
  }
  props.onOpenInWeather(city);
}

async function handleRemove(city: GeoCity, index: number): Promise<void> {
  removeFavorite(city);
  await nextTick();
  if (favorites.value.length === 0) {
    props.tabButtonRef?.focus();
    return;
  }
  const targetIndex = index > 0 ? index - 1 : 0;
  openBtnRefs.value[targetIndex]?.focus();
}

onUnmounted(() => {
  if (openLimitTimer) clearTimeout(openLimitTimer);
});
</script>

<template>
  <section class="favorites-tab" :aria-label="t('tab.favorites')">
    <!-- ── Empty state ─────────────────────────────────────────────── -->
    <div
      v-if="favorites.length === 0"
      class="favorites-tab__empty"
      tabindex="-1"
    >
      <span class="favorites-tab__empty-icon" aria-hidden="true">★</span>
      <p class="favorites-tab__empty-title">{{ t("favorites.empty.title") }}</p>
      <p class="favorites-tab__empty-hint">{{ t("favorites.empty.hint") }}</p>
    </div>

    <!-- ── Limit-reached inline message ───────────────────────────── -->
    <div v-if="openLimitVisible" class="favorites-tab__message" role="alert">
      {{ t("favorites.openLimitReached") }}
    </div>

    <!-- ── Favorites list ─────────────────────────────────────────── -->
    <ul v-if="favorites.length > 0" class="favorites-tab__list" role="list">
      <li
        v-for="(city, index) in favorites"
        :key="`${city.lat},${city.lon}`"
        class="favorites-tab__item"
      >
        <!-- Open button -->
        <button
          :ref="
            (el) => {
              if (el) openBtnRefs[index] = el as HTMLButtonElement;
            }
          "
          class="favorites-tab__open-btn"
          :aria-label="t('favorites.openBtn', { city: city.name })"
          @click="handleOpen(city)"
        >
          <span class="favorites-tab__item-name">{{ city.name }}</span>
          <span class="favorites-tab__item-country">, {{ city.country }}</span>
          <span class="favorites-tab__open-arrow" aria-hidden="true">→</span>
        </button>

        <!-- Remove button -->
        <button
          class="favorites-tab__remove-btn"
          :aria-label="t('favorites.removeBtn', { city: city.name })"
          @click="handleRemove(city, index)"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 1L13 13M13 1L1 13"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
/* ── Tab section wrapper ──────────────────────────────────────────────── */

.favorites-tab {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  padding: var(--space-md);
}

/* ── Empty state ──────────────────────────────────────────────────────── */

.favorites-tab__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-lg) var(--space-md);
  text-align: center;
  color: var(--color-text);
  opacity: 0.6;
}

.favorites-tab__empty-icon {
  font-size: 2.5rem;
  line-height: 1;
  color: var(--color-text-muted);
}

.favorites-tab__empty-title {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--color-text);
}

.favorites-tab__empty-hint {
  margin: 0;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  line-height: 1.5;
}

/* ── Inline limit/error message ───────────────────────────────────────── */

.favorites-tab__message {
  padding: var(--space-sm) var(--space-md);
  font-size: 12px;
  line-height: 1.4;
  border-radius: var(--radius-sm);
  color: var(--color-warning);
  background: rgba(245, 158, 11, 0.1);
}

.favorites-tab__message--error {
  color: var(--color-error);
  background: var(--color-error-subtle);
}

/* ── List ─────────────────────────────────────────────────────────────── */

.favorites-tab__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

/* ── Individual favorite item ─────────────────────────────────────────── */

.favorites-tab__item {
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 56px;
  padding: 0 var(--space-xs);
  border-bottom: 1px solid var(--color-border);
  gap: var(--space-sm);
  border-radius: var(--radius-sm);
  transition: background-color 0.12s ease;
}

.favorites-tab__item:last-child {
  border-bottom: none;
}

.favorites-tab__item:hover {
  background: var(--color-surface);
}

/* ── Open button (takes up most of the row) ───────────────────────────── */

.favorites-tab__open-btn {
  flex: 1;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  gap: var(--space-xs);
  background: transparent;
  border: none;
  padding: var(--space-xs) var(--space-sm);
  cursor: pointer;
  text-align: left;
  border-radius: var(--radius-sm);
  min-height: 40px;
  transition: color 0.12s ease;
}

.favorites-tab__open-btn:hover {
  color: var(--color-primary);
}

.favorites-tab__open-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.favorites-tab__item-name {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--color-text);
  line-height: 1.2;
}

.favorites-tab__item-country {
  font-size: 13px;
  color: var(--color-text-muted);
  line-height: 1.2;
  flex-shrink: 0;
}

.favorites-tab__open-arrow {
  margin-left: auto;
  font-size: var(--font-size-sm);
  color: var(--color-primary);
  opacity: 0;
  transition:
    opacity 0.12s ease,
    transform 0.12s ease;
}

.favorites-tab__open-btn:hover .favorites-tab__open-arrow,
.favorites-tab__open-btn:focus-visible .favorites-tab__open-arrow {
  opacity: 1;
  transform: translateX(2px);
}

/* ── Remove (×) button ────────────────────────────────────────────────── */

.favorites-tab__remove-btn {
  width: 32px;
  height: 32px;
  padding: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--color-text-muted);
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.favorites-tab__remove-btn:hover {
  background-color: var(--color-error-subtle);
  color: var(--color-error);
}

.favorites-tab__remove-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
