<script setup lang="ts">
import { ref, toRef, onUnmounted } from "vue";
import { useCitySearch } from "./useCitySearch";
import { isFavorite } from "@/lib/storage/favorites";
import { t } from "@/lib/i18n";
import { AutocompleteDropdown, BaseButton, ErrorState } from "@/components";
import type { GeoCity, ApiError } from "@/services/openweather/types";
interface Props {
  activeCities?: GeoCity[];
  currentCity?: GeoCity;
  locale?: string;
}

const props = withDefaults(defineProps<Props>(), {
  activeCities: () => [],
  locale: "en",
});

const emit = defineEmits<{
  citySelected: [city: GeoCity];
  editCancelled: [];
}>();

const isEditMode = ref(false);
const duplicateVisible = ref(false);
const liveAnnounce = ref("");
let duplicateTimer: ReturnType<typeof setTimeout> | null = null;
const dropdownWasOpen = ref(false);

const {
  query,
  suggestions,
  status,
  apiError,
  lastQuery,
  search,
  selectCity,
  clear,
  retry,
} = useCitySearch({
  locale: toRef(props, "locale"),
  activeCities: toRef(props, "activeCities"),
});

function onSearch(val: string) {
  search(val);
}

function onSelect(city: GeoCity) {
  const ok = selectCity(city);
  if (!ok) {
    showDuplicate();
    return;
  }
  liveAnnounce.value = t("search.selected.announce", {
    name: city.name,
    country: city.country,
  });
  emit("citySelected", city);
  isEditMode.value = false;
  clear();
}

function showDuplicate() {
  duplicateVisible.value = true;
  if (duplicateTimer) clearTimeout(duplicateTimer);
  duplicateTimer = setTimeout(() => {
    duplicateVisible.value = false;
  }, 2000);
}

function onDropdownClosed() {
  dropdownWasOpen.value = true;
}

function onEscape() {
  if (dropdownWasOpen.value) {
    dropdownWasOpen.value = false;
    return;
  }
  if (isEditMode.value) {
    emit("editCancelled");
    isEditMode.value = false;
    clear();
  } else {
    clear();
  }
}

function onChangeCity() {
  query.value = props.currentCity?.name ?? "";
  isEditMode.value = true;
}

function getErrorMessage(err: ApiError | null): string {
  if (!err) return t("search.error.unknown");
  switch (err.kind) {
    case "network":
      return t("search.error.network");
    case "http":
      return t("search.error.http", { code: String(err.status) });
    case "json_parse":
      return t("search.error.parse");
    case "validation":
      return t("search.error.parse");
    default:
      return t("search.error.unknown");
  }
}

onUnmounted(() => {
  if (duplicateTimer) clearTimeout(duplicateTimer);
});
</script>

<template>
  <div
    class="city-search"
    role="search"
    :aria-label="t('search.ariaLabel')"
    @keydown.escape="onEscape"
  >
    <div aria-live="polite" aria-atomic="true" class="sr-only">
      {{ liveAnnounce }}
    </div>

    <div v-if="currentCity && !isEditMode" class="city-search__selected">
      <span class="city-search__city-name"
        >{{ currentCity.name }}, {{ currentCity.country }}</span
      >
      <div class="city-search__actions">
        <BaseButton
          variant="ghost"
          size="sm"
          :aria-label="t('search.changeCity')"
          @click="onChangeCity"
        />
      </div>
    </div>

    <template v-else>
      <AutocompleteDropdown
        :model-value="query"
        :suggestions="suggestions"
        :loading="status === 'loading'"
        :placeholder="t('search.placeholder')"
        :label="t('search.ariaLabel')"
        :loading-label="t('search.loading')"
        :empty-message="t('search.noResults', { query: lastQuery })"
        @update:model-value="onSearch"
        @select="onSelect"
        @closed="onDropdownClosed"
      >
        <template #option="{ suggestion }">
          <span
            v-if="isFavorite(suggestion.lat, suggestion.lon)"
            class="city-search__star"
            aria-hidden="true"
            >★</span
          >
          <span
            >{{ suggestion.name }}, {{ suggestion.country
            }}<span v-if="suggestion.state"
              >, {{ suggestion.state }}</span
            ></span
          >
        </template>
      </AutocompleteDropdown>

      <p v-if="duplicateVisible" class="city-search__duplicate" role="alert">
        {{ t("search.duplicate") }}
      </p>

      <ErrorState
        v-if="status === 'error' && apiError"
        :message="getErrorMessage(apiError)"
        @retry="retry"
      />

      <div v-if="isEditMode" class="city-search__actions">
        <BaseButton variant="ghost" size="sm" @click="onEscape">
          {{ t("search.cancel") }}
        </BaseButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.city-search {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.city-search__selected {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  height: 40px;
}

.city-search__city-name {
  font-weight: 500;
  color: var(--color-text);
  font-size: var(--font-size-md);
}

.city-search__actions {
  display: flex;
  gap: var(--space-xs);
  justify-content: flex-end;
}

.city-search__duplicate {
  font-size: var(--font-size-sm);
  color: var(--color-error);
  margin: 0;
}

.city-search__star {
  color: var(--color-primary);
  margin-right: var(--space-xs);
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
