<script setup lang="ts">
import type { CSSProperties } from 'vue'
import { computed } from 'vue'
import { useStore } from '../store'
import { BackgroundTypes } from '../types'
import Switcher from './ChartBuilder/Switcher.vue'

const store = useStore()

const visibleItems = computed(() => store.items.slice(0, store.chart.size.x * store.chart.size.y))

const chartStyle = computed<CSSProperties>(() => {
  const chart = store.chart

  if (chart.backgroundType === BackgroundTypes.Image && chart.backgroundUrl) {
    return {
      backgroundImage: `url("${chart.backgroundUrl}")`,
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
      backgroundSize: 'cover',
      color: chart.textColor,
      fontFamily: chart.font || 'monospace',
    }
  }

  return {
    backgroundColor: chart.backgroundType === BackgroundTypes.Color ? chart.backgroundColor : '#000000',
    color: chart.textColor,
    fontFamily: chart.font || 'monospace',
  }
})
</script>

<template>
  <main class="mobile-chart-view" :style="chartStyle">
    <div class="mobile-chart-toolbar">
      <label for="chart-switcher">Saved chart</label>
      <Switcher />
    </div>
    <h1 v-if="store.chart.title" class="mobile-chart-title">
      {{ store.chart.title }}
    </h1>
    <div class="mobile-chart-grid">
      <div
        v-for="item in visibleItems"
        :key="item.originalIndex"
        class="mobile-chart-slot"
      >
        <div
          class="mobile-cover-frame"
          :class="{ placeholder: !item.data }"
          :style="{
            borderRadius: store.chart.roundCorners ? '5px' : '0',
            boxShadow: store.chart.shadows ? '1px 1px 3px rgba(0, 0, 0, 0.6)' : 'none',
          }"
        >
          <img
            v-if="item.data"
            :src="item.data.coverURL"
            :alt="item.title || item.data.title"
          >
          <span v-if="store.chart.showNumbers && item.number" class="mobile-number">
            {{ item.number }}
          </span>
        </div>
        <span v-if="store.chart.showTitles && item.data" class="mobile-item-title">
          {{ item.title }}
        </span>
      </div>
    </div>
  </main>
</template>

<style scoped>
.mobile-chart-view {
  position: absolute;
  inset: 44px 0 0;
  overflow-y: auto;
  padding: 8px;
  background-color: #000000;
}

.mobile-chart-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  background: rgba(20, 20, 20, 0.8);
}

.mobile-chart-toolbar label {
  color: #ffffff;
  font-size: 0.9rem;
}

.mobile-chart-title {
  margin: 4px 0 12px;
  text-align: center;
  font-size: clamp(20px, 5vw, 32px);
  overflow-wrap: anywhere;
}

.mobile-chart-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: start;
  gap: 6px;
}

.mobile-chart-slot {
  min-width: 0;
}

.mobile-cover-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: rgba(90, 90, 90, 0.6);
}

.mobile-cover-frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.mobile-cover-frame.placeholder {
  background: rgba(90, 90, 90, 0.35);
}

.mobile-number {
  position: absolute;
  top: 2px;
  left: 3px;
  padding: 1px 4px;
  border-radius: 3px;
  color: #ffffff;
  background: rgba(0, 0, 0, 0.7);
  font: 11px/1.3 sans-serif;
}

.mobile-item-title {
  display: -webkit-box;
  min-height: 2.4em;
  margin-top: 3px;
  overflow: hidden;
  font-size: 10px;
  line-height: 1.2;
  text-align: center;
  text-overflow: ellipsis;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
</style>
