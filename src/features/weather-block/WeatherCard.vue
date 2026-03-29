<script setup lang="ts">
import { toRef, computed, ref, watch, nextTick } from "vue";
import { useWeatherCard } from "./useWeatherCard";
import BaseModal from "@/components/BaseModal.vue";
import {
  formatTemp,
  formatWindSpeed,
  degToCompass,
  getOWMIconUrl,
} from "./weatherUtils";
import { t } from "@/lib/i18n";
import {
  BaseCard,
  BaseLoader,
  BaseButton,
  ErrorState,
  EmptyState,
} from "@/components";
import type { GeoCity } from "@/services/openweather/types";

interface Props {
  city?: GeoCity | null;
  locale?: string;
}

const props = withDefaults(defineProps<Props>(), {
  city: null,
  locale: "en",
});

const { weather, status, apiError, isFav, favAlert, fetch, toggleFavorite } =
  useWeatherCard({
    city: toRef(props, "city"),
    locale: toRef(props, "locale"),
  });

const isLimitModalOpen = ref(false);

const handleToggleFavorite = () => {
  toggleFavorite();

  if (favAlert.value === "limit_reached") {
    isLimitModalOpen.value = true;

    setTimeout(() => {
      favAlert.value = null;
    }, 0);
  }
};
const iconUrl = computed(() =>
  weather.value?.icon ? getOWMIconUrl(weather.value.icon) : null,
);

const errorMessage = computed((): string => {
  void props.locale;
  const err = apiError.value;
  if (!err) return t("weather.error.unknown");
  switch (err.kind) {
    case "network":
      return t("weather.error.network");
    case "http":
      return t("weather.error.http");
    case "json_parse":
      return t("weather.error.parse");
    case "validation":
      return t("weather.error.parse");
    default:
      return t("weather.error.unknown");
  }
});

const favAlertMessage = computed((): string => {
  void props.locale;
  switch (favAlert.value) {
    case "limit_reached":
      return t("weather.favorite.limitReached");
    case "storage_error":
      return t("weather.favorite.storageError");
    case "duplicate":
      return t("weather.favorite.duplicate");
    default:
      return "";
  }
});

const isRefreshing = ref(false);
async function handleRefresh(): Promise<void> {
  isRefreshing.value = true;
  await fetch();
  isRefreshing.value = false;
}

const cardAriaLabel = computed((): string | undefined => {
  void props.locale;
  const name = weather.value?.cityName ?? props.city?.name ?? "";
  return name ? t("weather.regionLabel", { city: name }) : undefined;
});

const srAnnouncement = ref<string>("");
watch(status, async (newStatus) => {
  if (newStatus === "loaded" && weather.value) {
    srAnnouncement.value = t("weather.regionLabel", {
      city: weather.value.cityName,
    });
    await nextTick();
    srAnnouncement.value = "";
  }
});
</script>

<template>
  <div>
    <EmptyState
      v-if="!city"
      :title="t('weather.empty.title')"
      :description="t('weather.empty.prompt')"
    />

    <BaseCard
      v-else
      variant="elevated"
      class="weather-card"
      role="region"
      :aria-label="cardAriaLabel"
      :aria-busy="status === 'loading'"
    >
      <template v-if="status === 'loading'">
        <div class="weather-card__loading">
          <BaseLoader size="lg" :label="t('search.loading')" />
        </div>
      </template>

      <template v-else-if="status === 'error'">
        <header class="weather-card__header">
          <h2 class="weather-card__city">
            {{ city.name }}, {{ city.country }}
          </h2>
        </header>
        <ErrorState
          :message="errorMessage"
          :retry-label="t('weather.error.retry')"
          @retry="fetch"
        />
      </template>

      <template v-else-if="status === 'loaded' && weather">
        <header class="weather-card__header">
          <h2 class="weather-card__city">
            {{ weather.cityName }}, {{ city.country }}
          </h2>

          <div class="weather-card__actions">
            <button
              class="weather-card__fav-btn"
              :aria-label="
                isFav ? t('weather.favorite.remove') : t('weather.favorite.add')
              "
              :aria-pressed="isFav"
              @click="handleToggleFavorite"
            >
              <span aria-hidden="true">{{ isFav ? "★" : "☆" }}</span>
            </button>

            <BaseButton
              variant="ghost"
              size="sm"
              :disabled="isRefreshing"
              :aria-label="t('weather.refresh')"
              @click="handleRefresh"
            >
              <span aria-hidden="true">↻</span>
              {{ t("weather.refresh") }}
            </BaseButton>
          </div>
        </header>

        <div
          v-if="favAlert && favAlert !== 'limit_reached'"
          class="weather-card__alert"
          role="alert"
        >
          {{ favAlertMessage }}
        </div>

        <!-- Main weather display -->
        <div class="weather-card__main">
          <img
            v-if="iconUrl"
            :src="iconUrl"
            :alt="weather.conditionDescription"
            class="weather-card__icon"
            width="64"
            height="64"
          />
          <div class="weather-card__temp">{{ formatTemp(weather.temp) }}</div>
          <div class="weather-card__condition">
            {{ weather.conditionDescription }}
          </div>
        </div>

        <!-- Detail grid: feels-like, min/max, humidity, wind -->
        <dl class="weather-card__details">
          <div class="weather-card__detail">
            <dt>{{ t("weather.feelsLike") }}</dt>
            <dd>{{ formatTemp(weather.feelsLike) }}</dd>
          </div>
          <div class="weather-card__detail">
            <dt>{{ t("weather.minMax") }}</dt>
            <dd>
              {{ formatTemp(weather.tempMin) }} /
              {{ formatTemp(weather.tempMax) }}
            </dd>
          </div>
          <div class="weather-card__detail">
            <dt>{{ t("weather.humidity") }}</dt>
            <dd>{{ weather.humidity }}%</dd>
          </div>
          <div class="weather-card__detail">
            <dt>{{ t("weather.wind") }}</dt>
            <dd>
              {{ formatWindSpeed(weather.windSpeed)
              }}<template v-if="weather.windSpeed > 0"
                >&thinsp;{{ degToCompass(weather.windDeg) }}</template
              >
            </dd>
          </div>
        </dl>

        <!-- Screen reader live announcement -->
        <div class="sr-only" aria-live="polite" aria-atomic="true">
          {{ srAnnouncement }}
        </div>
      </template>
    </BaseCard>
    <BaseModal
      v-model="isLimitModalOpen"
      :title="t('weather.favorite.limitReached.title')"
      :close-label="t('blocks.closeLabel')"
      :close-on-backdrop="false"
    >
      <p>{{ t("weather.favorite.limitReached") }}</p>
    </BaseModal>
  </div>
</template>

<style scoped>
.weather-card {
  padding: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.weather-card__loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 160px;
}

.weather-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-sm);
}

.weather-card__city {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
  line-height: 1.2;
}

.weather-card__actions {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  flex-shrink: 0;
}

.weather-card__fav-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  font-size: 1.125rem;
  color: var(--color-text-muted);
  opacity: 0.5;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    opacity 0.15s ease;
  flex-shrink: 0;
}

.weather-card__fav-btn:hover:not(:disabled) {
  background-color: var(--color-primary-subtle);
  opacity: 1;
}

.weather-card__fav-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Filled/active state: gold star */
.weather-card__fav-btn[aria-pressed="true"] {
  color: #f59e0b;
  opacity: 1;
}

.weather-card__fav-btn[aria-pressed="true"]:hover {
  background-color: var(--color-primary-subtle);
}

/* Disabled: at limit, city not yet favorited */
.weather-card__fav-btn:disabled,
.weather-card__fav-btn--disabled {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}

.weather-card__alert {
  font-size: var(--font-size-sm);
  color: var(--color-error);
  background: var(--color-error-subtle);
  border-radius: var(--radius-sm);
  padding: var(--space-2) var(--space-3);
}

.weather-card__main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) 0;
}

.weather-card__icon {
  width: 64px;
  height: 64px;
  object-fit: contain;
}

.weather-card__temp {
  font-size: var(--font-size-2xl);
  font-weight: 600;
  color: var(--color-text);
  line-height: 1;
}

.weather-card__condition {
  font-size: var(--font-size-md);
  color: var(--color-text-muted);
  text-transform: capitalize;
}

.weather-card__details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
  margin: 0;
  padding: var(--space-2) 0 0;
}

.weather-card__detail {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.weather-card__detail dt {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.weather-card__detail dd {
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--color-text);
  margin: 0;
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
