<script setup lang="ts">
import { ref, watch } from 'vue'
import { useStore } from '../store'
import ChartBuilder from './ChartBuilder/index.vue'
import MobileChartView from './MobileChartView.vue'
import Sidebar from './Sidebar/index.vue'

type MobileMode = 'view' | 'edit'

const store = useStore()
const mode = ref<MobileMode>('view')

watch(mode, (newMode) => {
  if (newMode === 'edit' && store.collapsed)
    store.toggleCollapse()
})
</script>

<template>
  <div class="mobile-page">
    <nav class="mobile-mode-switch" aria-label="Mobile chart mode">
      <button
        type="button"
        :aria-pressed="mode === 'view'"
        :class="{ active: mode === 'view' }"
        @click="mode = 'view'"
      >
        View
      </button>
      <button
        type="button"
        :aria-pressed="mode === 'edit'"
        :class="{ active: mode === 'edit' }"
        @click="mode = 'edit'"
      >
        Edit
      </button>
    </nav>

    <MobileChartView v-if="mode === 'view'" />

    <div v-else :class="`main mobile-main ${store.collapsed ? 'collapsed' : ''}`">
      <Sidebar />
      <ChartBuilder />
    </div>
  </div>
</template>

<style scoped>
.mobile-page {
  position: relative;
  height: 100dvh;
  width: 100vw;
  overflow: hidden;
}

.mobile-mode-switch {
  position: fixed;
  z-index: 5;
  top: 0;
  left: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
  height: 44px;
  padding: 4px;
  gap: 4px;
  background: #000000;
}

.mobile-mode-switch button {
  border: 0;
  border-radius: 4px;
  background: #393939;
  color: #ffffff;
  font-size: 1rem;
}

.mobile-mode-switch button.active {
  background: var(--accent);
  color: #000000;
}

.mobile-main {
  top: 44px;
  height: calc(100dvh - 44px);
  max-height: calc(100dvh - 44px);
}

.mobile-main :deep(#top-bar) {
  top: 44px;
}
</style>
