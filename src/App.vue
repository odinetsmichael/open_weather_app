<script setup lang="ts">
import { ref } from "vue";
import { AppHeader, WeatherGrid } from "@/app";

type TabId = "weather" | "favorites";

const activeTab = ref<TabId>("weather");
</script>

<template>
  <div class="app-layout">
    <AppHeader />
    <main class="app-main">
      <div
        role="tabpanel"
        id="tabpanel-weather"
        :aria-labelledby="`tab-weather`"
        tabindex="0"
        v-show="activeTab === 'weather'"
      >
        <WeatherGrid />
      </div>
      <div
        role="tabpanel"
        id="tabpanel-favorites"
        :aria-labelledby="`tab-favorites`"
        tabindex="0"
        v-show="activeTab === 'favorites'"
      >
        <div class="app-container app-favorites-placeholder">
          <p>Favorites will appear here.</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.app-main {
  flex: 1;
  background: var(--color-bg);
}

.app-favorites-placeholder {
  padding-top: var(--space-6);
  color: var(--color-text-muted);
  font-size: var(--font-size-md);
}
</style>
