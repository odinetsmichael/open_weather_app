<script setup lang="ts">
import { useLocale } from "@/features/language/useLocale";

const { locale, changeLocale } = useLocale();
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner app-container">
      <span class="app-header__logo"
        ><span aria-hidden="true">☁</span> WeatherApp</span
      >
      <nav class="lang-switcher" aria-label="Language switcher">
        <button
          class="lang-switcher__btn"
          :class="{ 'lang-switcher__btn--active': locale === 'en' }"
          :aria-pressed="locale === 'en'"
          @click="locale !== 'en' && changeLocale('en')"
        >
          EN
        </button>
        <span class="lang-switcher__sep" aria-hidden="true">|</span>
        <button
          class="lang-switcher__btn"
          :class="{ 'lang-switcher__btn--active': locale === 'uk' }"
          :aria-pressed="locale === 'uk'"
          @click="locale !== 'uk' && changeLocale('uk')"
        >
          UK
        </button>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  height: var(--header-height);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.app-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}

.app-header__logo {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: var(--color-text);
  user-select: none;
}

.lang-switcher {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.lang-switcher__sep {
  color: var(--color-border);
  font-size: var(--font-size-sm);
  line-height: 1;
}

.lang-switcher__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: var(--space-2) var(--space-3);
  font-size: var(--font-size-sm);
  font-weight: 400;
  color: var(--color-text-muted);
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}

.lang-switcher__btn--active {
  background: var(--color-primary);
  color: var(--color-surface);
  font-weight: 700;
}

.lang-switcher__btn:not(.lang-switcher__btn--active):hover {
  background: var(--color-primary-subtle);
  color: var(--color-text);
}

.lang-switcher__btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
