<script setup lang="ts">
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
  nextTick,
} from "vue";
import { Chart } from "@/lib/chart/index";
import { t } from "@/lib/i18n";
import { BaseLoader, ErrorState, EmptyState } from "@/components";
import type {
  ChartMode,
  ForecastPoint,
  DayAggregation,
} from "@/lib/chart/types";
import type { ApiError } from "@/services/openweather/types";
import type { GeoCity } from "@/services/openweather/types";
import type { ChartData, ChartOptions, ChartConfiguration } from "chart.js";

interface Props {
  mode: ChartMode;
  todayPoints: ForecastPoint[];
  fiveDayPoints: DayAggregation[];
  isLoading: boolean;
  error: ApiError | null;
  city: GeoCity;
  locale: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{ retry: [] }>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
let chartInstance: InstanceType<typeof Chart> | null = null;
let mutationObserver: MutationObserver | null = null;

function getCssVar(name: string): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

const currentPoints = computed(() =>
  props.mode === "today" ? props.todayPoints : props.fiveDayPoints,
);

const isEmpty = computed(
  () => !props.isLoading && !props.error && currentPoints.value.length === 0,
);

const showCanvas = computed(
  () => !props.isLoading && !props.error && !isEmpty.value,
);

const ariaLabel = computed(() => {
  void props.locale;
  const modeKey =
    props.mode === "today" ? t("chart.aria.today") : t("chart.aria.fiveDay");
  return t("chart.aria.label", { city: props.city.name, mode: modeKey });
});

const srText = computed(() => {
  void props.locale;
  const pts = currentPoints.value;
  if (pts.length === 0) return "";
  const first =
    "hour" in pts[0]
      ? (pts[0] as ForecastPoint).hour
      : (pts[0] as DayAggregation).label;
  const last =
    "hour" in pts[pts.length - 1]
      ? (pts[pts.length - 1] as ForecastPoint).hour
      : (pts[pts.length - 1] as DayAggregation).label;
  return t("chart.aria.dataPoints", { count: pts.length, first, last });
});

const emptyTitle = computed(() => {
  void props.locale;
  return props.mode === "today"
    ? t("chart.empty.today")
    : t("chart.empty.fiveDay");
});

const errorMessage = computed((): string => {
  void props.locale;
  const err = props.error;
  if (!err) return t("chart.error.unknown");
  switch (err.kind) {
    case "network":
      return t("chart.error.network");
    case "http":
      return t("chart.error.http");
    case "json_parse":
    case "validation":
      return t("chart.error.parse");
    default:
      return t("chart.error.unknown");
  }
});

function buildLineConfig(): ChartConfiguration<"line"> {
  const primary = getCssVar("--color-primary") || "#2563eb";
  const mutedColor = getCssVar("--color-text-muted") || "#64748b";
  const borderColor = getCssVar("--color-border") || "#e2e8f0";
  const primaryFill = "rgba(37, 99, 235, 0.30)";

  const points = props.todayPoints;
  const temps = points.map((p) => p.temp);
  const minT = temps.length ? Math.min(...temps) : 0;
  const maxT = temps.length ? Math.max(...temps) : 0;

  const data: ChartData<"line"> = {
    labels: points.map((p) => p.hour),
    datasets: [
      {
        label: t("chart.legend.avg"),
        data: temps,
        borderColor: primary,
        backgroundColor: primaryFill,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const pt = points[ctx.dataIndex];
            const tempStr = `${ctx.parsed.y}${t("chart.unit.celsius")}`;
            return pt ? [tempStr, pt.conditionDescription] : [tempStr];
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: mutedColor, font: { size: 11 } },
        grid: { color: borderColor },
      },
      y: {
        suggestedMin: minT - 2,
        suggestedMax: maxT + 2,
        ticks: {
          color: mutedColor,
          font: { size: 11 },
          precision: 0,
          callback: (value) => `${value}${t("chart.unit.celsius")}`,
        },
        grid: { color: borderColor },
        title: {
          display: true,
          text: t("chart.yAxis.label"),
          color: mutedColor,
          font: { size: 11 },
        },
      },
    },
  };

  return { type: "line", data, options };
}

function buildBarConfig(): ChartConfiguration {
  const primary = getCssVar("--color-primary") || "#2563eb";
  const textColor = getCssVar("--color-text") || "#1e293b";
  const mutedColor = getCssVar("--color-text-muted") || "#64748b";
  const borderColor = getCssVar("--color-border") || "#e2e8f0";

  const points = props.fiveDayPoints;
  const allTemps = [
    ...points.map((p) => p.avgTemp),
    ...points.map((p) => p.minTemp),
    ...points.map((p) => p.maxTemp),
  ];
  const globalMin = allTemps.length ? Math.min(...allTemps) : 0;
  const globalMax = allTemps.length ? Math.max(...allTemps) : 0;

  const data = {
    labels: points.map((p) => p.label),
    datasets: [
      {
        type: "bar" as const,
        label: t("chart.legend.avg"),
        data: points.map((p) => p.avgTemp),
        backgroundColor: primary,
        borderColor: primary,
        borderWidth: 1,
        order: 2,
      },
      {
        type: "line" as const,
        label: t("chart.legend.min"),
        data: points.map((p) => p.minTemp),
        borderColor: "rgba(74, 144, 217, 0.7)",
        backgroundColor: "transparent",
        borderDash: [4, 4],
        fill: false,
        tension: 0.3,
        pointRadius: 3,
        order: 1,
      },
      {
        type: "line" as const,
        label: t("chart.legend.max"),
        data: points.map((p) => p.maxTemp),
        borderColor: "rgba(224, 123, 57, 0.7)",
        backgroundColor: "transparent",
        borderDash: [4, 4],
        fill: false,
        tension: 0.3,
        pointRadius: 3,
        order: 1,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: textColor,
          boxWidth: 12,
          padding: 12,
          font: { size: 11 },
        },
      },
      tooltip: {
        mode: "index",
        callbacks: {
          label: (ctx) =>
            `${ctx.dataset.label}: ${ctx.parsed.y}${t("chart.unit.celsius")}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: mutedColor, font: { size: 11 } },
        grid: { color: borderColor },
      },
      y: {
        suggestedMin: globalMin - 2,
        suggestedMax: globalMax + 2,
        ticks: {
          color: mutedColor,
          font: { size: 11 },
          precision: 0,
          callback: (value) => `${value}${t("chart.unit.celsius")}`,
        },
        grid: { color: borderColor },
        title: {
          display: true,
          text: t("chart.yAxis.label"),
          color: textColor,
          font: { size: 11 },
        },
      },
    },
  };

  return { type: "bar", data, options };
}

function buildChartConfig(): ChartConfiguration<"line"> | ChartConfiguration {
  return props.mode === "today" ? buildLineConfig() : buildBarConfig();
}

function destroyChart(): void {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
}

function createChart(): void {
  const canvas = canvasRef.value;
  if (!canvas) return;
  destroyChart();
  const config = buildChartConfig();
  chartInstance = new Chart(canvas, config as ChartConfiguration);
}

function updateChartData(): void {
  if (!chartInstance) return;
  if (props.mode === "today") {
    const points = props.todayPoints;
    chartInstance.data.labels = points.map((p) => p.hour);
    if (chartInstance.data.datasets[0]) {
      chartInstance.data.datasets[0].data = points.map((p) => p.temp);
    }
  } else {
    const points = props.fiveDayPoints;
    chartInstance.data.labels = points.map((p) => p.label);
    if (chartInstance.data.datasets[0])
      chartInstance.data.datasets[0].data = points.map((p) => p.avgTemp);
    if (chartInstance.data.datasets[1])
      chartInstance.data.datasets[1].data = points.map((p) => p.minTemp);
    if (chartInstance.data.datasets[2])
      chartInstance.data.datasets[2].data = points.map((p) => p.maxTemp);
  }
  chartInstance.update();
}

let prevMode: ChartMode = props.mode;
let prevLocale: string = props.locale;

watch(
  [
    () => props.mode,
    () => props.todayPoints,
    () => props.fiveDayPoints,
    () => props.locale,
  ],
  ([newMode, , , newLocale]) => {
    const modeChanged = newMode !== prevMode;
    const localeChanged = newLocale !== prevLocale;
    prevMode = newMode as ChartMode;
    prevLocale = newLocale as string;
    if (modeChanged || localeChanged) {
      destroyChart();
      nextTick(() => createChart());
    } else {
      updateChartData();
    }
  },
);

watch(
  () => showCanvas.value,
  (visible) => {
    if (visible) {
      nextTick(() => {
        if (!chartInstance) {
          createChart();
        } else {
          chartInstance.resize();
        }
      });
    }
  },
);

onMounted(() => {
  createChart();

  mutationObserver = new MutationObserver(() => {
    destroyChart();
    nextTick(() => createChart());
  });
  mutationObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
});

onBeforeUnmount(() => {
  if (mutationObserver) {
    mutationObserver.disconnect();
    mutationObserver = null;
  }
  destroyChart();
});
</script>

<template>
  <div class="weather-chart" :aria-busy="isLoading">
    <div class="weather-chart__canvas-wrapper">
      <canvas
        ref="canvasRef"
        class="weather-chart__canvas"
        :style="{ visibility: showCanvas ? 'visible' : 'hidden' }"
        role="img"
        :aria-label="ariaLabel"
        :aria-hidden="!showCanvas"
        ><p class="sr-only">{{ srText }}</p></canvas
      >
    </div>

    <div
      v-if="isLoading"
      class="weather-chart__state weather-chart__state--overlay"
    >
      <BaseLoader size="lg" :label="t('chart.loading')" />
    </div>

    <ErrorState
      v-else-if="error"
      class="weather-chart__state weather-chart__state--overlay"
      :message="errorMessage"
      :retry-label="t('chart.error.retry')"
      @retry="emit('retry')"
    />

    <EmptyState
      v-else-if="isEmpty"
      class="weather-chart__state weather-chart__state--overlay"
      :title="emptyTitle"
    />
  </div>
</template>

<style scoped>
.weather-chart {
  position: relative;
  min-height: 220px;
}

.weather-chart__canvas-wrapper {
  height: 220px;
  width: 100%;
  position: relative;
}

.weather-chart__canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.weather-chart__state {
  display: flex;
  align-items: center;
  justify-content: center;
}

.weather-chart__state--overlay {
  position: absolute;
  inset: 0;
  background: var(--color-surface);
  z-index: 1;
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
