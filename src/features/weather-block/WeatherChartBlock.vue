<script setup lang="ts">
import { ref, toRef, computed, watch } from "vue";
import { useForecastChart } from "./useForecastChart";
import ForecastToggle from "./ForecastToggle.vue";
import DayNightToggle from "./DayNightToggle.vue";
import WeatherChart from "./WeatherChart.vue";
import type { GeoCity } from "@/services/openweather/types";
import type { DayNightMode } from "@/lib/storage/types";
import { saveBlockMode, loadBlockMode } from "@/lib/storage";

interface Props {
  city: GeoCity;
  locale: string;
  blockId: number;
}

const props = defineProps<Props>();

const cityRef = computed<GeoCity | undefined>(() => props.city);
const localeRef = toRef(props, "locale");

const dayNightRef = ref<DayNightMode>("day");

// Load persisted state synchronously before watch is registered to avoid spurious saves on mount
const _savedMode = loadBlockMode(props.blockId);
dayNightRef.value = _savedMode.dayNight;

const { mode, isLoading, error, todayPoints, fiveDayPoints, retry } =
  useForecastChart({
    city: cityRef,
    locale: localeRef,
    dayNight: dayNightRef,
  });

mode.value = _savedMode.chartMode;

watch([mode, dayNightRef], () => {
  saveBlockMode(props.blockId, {
    chartMode: mode.value,
    dayNight: dayNightRef.value,
  });
});
</script>

<template>
  <div class="weather-chart-block">
    <div class="chart-toggles">
      <DayNightToggle
        v-model="dayNightRef"
        :locale="locale"
        :is-loading="isLoading"
      />
      <ForecastToggle v-model="mode" :locale="locale" :is-loading="isLoading" />
    </div>
    <WeatherChart
      :mode="mode"
      :today-points="todayPoints"
      :five-day-points="fiveDayPoints"
      :is-loading="isLoading"
      :error="error"
      :city="city"
      :locale="locale"
      @retry="retry"
    />
  </div>
</template>

<style scoped>
.weather-chart-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  margin-top: var(--space-sm);
}

.chart-toggles {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
