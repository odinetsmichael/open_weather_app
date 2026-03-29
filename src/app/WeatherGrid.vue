<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import { useLocale } from "@/features/language/useLocale";
import { t } from "@/lib/i18n";
import { saveBlocks, loadBlocks } from "@/lib/storage";
import { detectCity } from "@/services/geolocation";
import CitySearch from "@/features/weather-block/CitySearch.vue";
import WeatherCard from "@/features/weather-block/WeatherCard.vue";
import WeatherChartBlock from "@/features/weather-block/WeatherChartBlock.vue";
import BaseModal from "@/components/BaseModal.vue";
import BaseLoader from "@/components/BaseLoader.vue";
import BaseButton from "@/components/BaseButton.vue";
import FavoritesTab from "@/features/favorites/FavoritesTab.vue";
import { useFavorites } from "@/composables/useFavorites";
import type { GeoCity } from "@/services/openweather/types";

const MAX_BLOCKS = 5;

interface WeatherBlock {
  id: number;
  city: GeoCity | undefined;
}

const { locale } = useLocale();
const blocks = ref<WeatherBlock[]>([{ id: 1, city: undefined }]);
let nextId = 2;

const isDetecting = ref(false);
const pendingDeleteId = ref<number | null>(null);
let _deleteTriggerEl: HTMLElement | null = null;
let _detectAbortCtrl: AbortController | null = null;

const canAdd = computed(() => blocks.value.length < MAX_BLOCKS);
const allCities = computed(() =>
  blocks.value.map((b) => b.city).filter((c): c is GeoCity => c !== undefined),
);

const deleteModalOpen = computed({
  get: () => pendingDeleteId.value !== null,
  set: (open: boolean) => {
    if (!open) pendingDeleteId.value = null;
  },
});

const pendingCity = computed<GeoCity | undefined>(() => {
  if (pendingDeleteId.value === null) return undefined;
  return blocks.value.find((b) => b.id === pendingDeleteId.value)?.city;
});

// ── Tab state ────────────────────────────────────────────────────────────
type TabId = "weather" | "favorites";
const activeTab = ref<TabId>("weather");
const favTabBtnRef = ref<HTMLButtonElement | null>(null);
const panelTransitioning = ref(false);
const liveMessage = ref("");

const { favorites } = useFavorites();
const favCount = computed(() => favorites.value.length);

watch(favCount, (newCount, oldCount) => {
  if (newCount !== oldCount) {
    liveMessage.value =
      newCount > 0
        ? t("tab.favoritesCount", { count: String(newCount) })
        : t("tab.favorites");
    nextTick(() => {
      liveMessage.value = "";
    });
  }
});

function switchTab(id: TabId): void {
  if (id === activeTab.value) return;
  activeTab.value = id;
  panelTransitioning.value = true;
  nextTick(() => {
    setTimeout(() => {
      panelTransitioning.value = false;
    }, 150);
  });
}

function onTabKeydown(e: KeyboardEvent): void {
  const tabs: TabId[] = ["weather", "favorites"];
  const currentIdx = tabs.indexOf(activeTab.value);
  if (e.key === "ArrowRight") {
    e.preventDefault();
    switchTab(tabs[(currentIdx + 1) % tabs.length]);
    const target = e.currentTarget as HTMLElement | null;
    nextTick(() => {
      target
        ?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
        ?.focus();
    });
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    switchTab(tabs[(currentIdx - 1 + tabs.length) % tabs.length]);
    const target = e.currentTarget as HTMLElement | null;
    nextTick(() => {
      target
        ?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
        ?.focus();
    });
  }
}

function openFavoriteInWeather(city: GeoCity): void {
  const round = (n: number) => Math.round(n * 10000) / 10000;
  const alreadyOpen = blocks.value.some(
    (b) =>
      b.city !== undefined &&
      round(b.city.lat) === round(city.lat) &&
      round(b.city.lon) === round(city.lon),
  );
  if (!alreadyOpen && blocks.value.length < MAX_BLOCKS) {
    blocks.value.push({ id: nextId++, city });
    saveBlocks(blocks.value);
  }
  switchTab("weather");
}

// ── Block management ─────────────────────────────────────────────────────

function addBlock() {
  if (!canAdd.value) return;
  blocks.value.push({ id: nextId++, city: undefined });
}

function removeBlock(id: number) {
  if (blocks.value.length === 1) return;
  blocks.value = blocks.value.filter((b) => b.id !== id);
  saveBlocks(blocks.value);
}

function onCitySelected(blockId: number, city: GeoCity) {
  const block = blocks.value.find((b) => b.id === blockId);
  if (block) {
    block.city = city;
    saveBlocks(blocks.value);
  }
}

function requestDelete(blockId: number, event: MouseEvent) {
  const block = blocks.value.find((b) => b.id === blockId);
  if (!block) return;
  if (block.city === undefined) {
    removeBlock(blockId);
    return;
  }
  if (blocks.value.length === 1) return;
  _deleteTriggerEl = event.currentTarget as HTMLElement;
  pendingDeleteId.value = blockId;
}

// Single watch covers ALL modal close paths:
// Cancel button, Confirm button, Escape key, and BaseModal header x button.
watch(deleteModalOpen, (open) => {
  if (!open) {
    nextTick(() => {
      if (_deleteTriggerEl?.isConnected) _deleteTriggerEl.focus();
      _deleteTriggerEl = null;
    });
  }
});

function confirmDelete() {
  if (pendingDeleteId.value === null) return;
  removeBlock(pendingDeleteId.value);
  pendingDeleteId.value = null;
}

function cancelDelete() {
  pendingDeleteId.value = null;
}

onMounted(async () => {
  const persisted = loadBlocks();

  if (persisted !== null && persisted.length > 0) {
    blocks.value = persisted.map((b) => ({ id: b.id, city: b.city }));
    nextId = Math.max(...persisted.map((b) => b.id)) + 1;
    return;
  }

  _detectAbortCtrl = new AbortController();
  isDetecting.value = true;
  try {
    const loc = await detectCity(_detectAbortCtrl.signal);
    blocks.value[0].city = {
      name: loc.city,
      lat: loc.lat,
      lon: loc.lon,
      country: loc.country,
    };
    saveBlocks(blocks.value);
  } catch {
    // Silent failure
  } finally {
    isDetecting.value = false;
    _detectAbortCtrl = null;
  }
});

onUnmounted(() => {
  _detectAbortCtrl?.abort();
});
</script>

<template>
  <div class="weather-grid app-container">
    <!-- sr-only live region for badge/status announcements -->
    <div class="sr-only" aria-live="polite" aria-atomic="true">
      {{ liveMessage }}
    </div>

    <!-- Tab bar -->
    <nav
      class="tab-bar"
      role="tablist"
      :aria-label="t('app.tabsLabel')"
      @keydown="onTabKeydown"
    >
      <button
        id="tab-weather"
        class="tab-bar__tab"
        :class="{ 'tab-bar__tab--active': activeTab === 'weather' }"
        role="tab"
        :aria-selected="activeTab === 'weather'"
        aria-controls="panel-weather"
        :tabindex="activeTab === 'weather' ? 0 : -1"
        @click="switchTab('weather')"
      >
        {{ t("tab.weather") }}
      </button>

      <button
        id="tab-favorites"
        ref="favTabBtnRef"
        class="tab-bar__tab"
        :class="{ 'tab-bar__tab--active': activeTab === 'favorites' }"
        role="tab"
        :aria-selected="activeTab === 'favorites'"
        aria-controls="panel-favorites"
        :tabindex="activeTab === 'favorites' ? 0 : -1"
        @click="switchTab('favorites')"
      >
        {{ t("tab.favorites") }}
        <span v-if="favCount > 0" class="tab-bar__badge" aria-hidden="true">{{
          favCount
        }}</span>
      </button>
    </nav>

    <!-- Weather tab panel -->
    <div
      id="panel-weather"
      role="tabpanel"
      aria-labelledby="tab-weather"
      v-show="activeTab === 'weather'"
      :class="{
        'tab-panel--fade-in': activeTab === 'weather' && panelTransitioning,
      }"
    >
      <TransitionGroup name="block" tag="div" class="weather-grid__blocks">
        <article
          v-for="(block, index) in blocks"
          :key="block.id"
          class="weather-block"
          :aria-label="t('blocks.blockAria', { n: String(index + 1) })"
        >
          <button
            v-if="blocks.length > 1"
            class="weather-block__delete-btn"
            :aria-label="
              block.city
                ? t('blocks.removeAria', { city: block.city.name })
                : t('blocks.removeEmptyAria')
            "
            @click="requestDelete(block.id, $event)"
          >
            <svg
              width="14"
              height="14"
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

          <div
            v-if="index === 0 && isDetecting"
            class="weather-block__skeleton"
          >
            <BaseLoader size="lg" :label="t('blocks.skeleton.aria')" />
          </div>

          <template v-else>
            <CitySearch
              :active-cities="allCities"
              :current-city="block.city"
              :locale="locale"
              @city-selected="(city) => onCitySelected(block.id, city)"
            />

            <WeatherCard
              v-if="block.city"
              :city="block.city"
              :locale="locale"
              class="weather-block__card"
            />

            <WeatherChartBlock
              v-if="block.city"
              :city="block.city"
              :locale="locale"
              :block-id="block.id"
            />
          </template>
        </article>
      </TransitionGroup>

      <button
        class="weather-grid__add-btn"
        :class="{ 'weather-grid__add-btn--disabled': !canAdd }"
        :disabled="!canAdd || undefined"
        :aria-disabled="!canAdd ? 'true' : undefined"
        :aria-label="t('blocks.addBlock')"
        :title="!canAdd ? t('blocks.maxReached') : undefined"
        @click="addBlock"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10 4V16M4 10H16"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
        <span>{{ t("blocks.addBlock") }}</span>
      </button>
    </div>

    <!-- Favorites tab panel -->
    <div
      id="panel-favorites"
      role="tabpanel"
      aria-labelledby="tab-favorites"
      v-show="activeTab === 'favorites'"
      :class="{
        'tab-panel--fade-in': activeTab === 'favorites' && panelTransitioning,
      }"
    >
      <FavoritesTab
        :locale="locale"
        :active-blocks="allCities"
        :on-open-in-weather="openFavoriteInWeather"
        :tab-button-ref="favTabBtnRef"
      />
    </div>

    <!-- Delete confirmation modal -->
    <BaseModal
      v-model="deleteModalOpen"
      :title="
        pendingCity
          ? t('blocks.removeTitle', { city: pendingCity.name })
          : t('blocks.removeGeneric')
      "
      :close-label="t('blocks.closeLabel')"
      :close-on-backdrop="false"
    >
      <p class="modal-confirm__body">
        {{
          pendingCity
            ? t("blocks.removeBody", { city: pendingCity.name })
            : t("blocks.removeGeneric")
        }}
      </p>

      <template #footer>
        <BaseButton variant="secondary" @click="cancelDelete">
          {{ t("blocks.cancelBtn") }}
        </BaseButton>
        <BaseButton variant="danger" @click="confirmDelete">
          {{ t("blocks.confirmBtn") }}
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.weather-grid {
  display: flex;
  flex-direction: column;
  padding: var(--space-sm) 0;
}

.weather-grid__blocks {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-lg);
  align-items: start;
  margin-bottom: var(--space-sm);
}

.weather-block {
  position: relative;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.weather-block__delete-btn {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 28px;
  height: 28px;
  padding: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--color-text-muted);
  cursor: pointer;
  line-height: 1;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
  flex-shrink: 0;
  z-index: 1;
}

.weather-block__delete-btn:hover {
  background-color: var(--color-error-subtle);
  color: var(--color-error);
}

.weather-block__delete-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.weather-block__skeleton {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  animation: skeleton-pulse 1.8s ease-in-out infinite;
}

@keyframes skeleton-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

@media (prefers-reduced-motion: reduce) {
  .weather-block__skeleton {
    animation: none;
  }
}

.weather-grid__add-btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  height: 40px;
  width: 100%;
  background: transparent;
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--font-size-sm);
  font-family: var(--font-sans);
  font-weight: 500;
  color: var(--color-text-muted);
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
  padding: 0 var(--space-md);
}

.weather-grid__add-btn:hover:not(:disabled) {
  background-color: var(--color-primary-subtle);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.weather-grid__add-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.weather-grid__add-btn--disabled,
.weather-grid__add-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  border-color: var(--color-border);
  background: transparent;
  color: var(--color-text-muted);
}

.modal-confirm__body {
  margin: 0;
  color: var(--color-text);
  font-size: var(--font-size-md);
  line-height: 1.6;
}

.block-enter-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.block-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
  position: absolute;
}

.block-move {
  transition: transform 0.2s ease;
}

.block-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.97);
}

.block-leave-to {
  opacity: 0;
  transform: scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .block-enter-active,
  .block-leave-active,
  .block-move {
    transition: none;
  }
}

/* Tab bar */

.tab-bar {
  display: flex;
  flex-direction: row;
  width: 100%;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--space-sm);
  gap: 0;
}

.tab-bar__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  height: 40px;
  padding: 0 var(--space-md);
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  border-radius: 0;
  font-size: var(--font-size-md);
  font-family: var(--font-sans);
  font-weight: 500;
  color: var(--color-text);
  opacity: 0.7;
  cursor: pointer;
  transition:
    color 0.15s ease,
    border-color 0.15s ease,
    opacity 0.15s ease;
  white-space: nowrap;
}

.tab-bar__tab--active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
  opacity: 1;
}

.tab-bar__tab:hover:not(.tab-bar__tab--active) {
  opacity: 0.9;
}

.tab-bar__tab:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}

.tab-bar__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 2px 6px;
  background: var(--color-primary);
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  border-radius: 10px;
  flex-shrink: 0;
}

.tab-panel--fade-in {
  animation: tab-panel-fade-in 0.15s ease forwards;
}

@keyframes tab-panel-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tab-panel--fade-in {
    animation: none;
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
