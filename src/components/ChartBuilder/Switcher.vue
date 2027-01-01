<script setup lang='ts'>
import type { Ref } from 'vue'
import type { StoredCharts } from '../../types'
import { ref, watch } from 'vue'
import { getActiveChartUuid, getStoredCharts, getUuids, setActiveChart } from '../../helpers/localStorage'
import { useStore } from '../../store'

const store = useStore()

const activeChartUuid: Ref<string> = ref(getActiveChartUuid())
const charts: Ref<StoredCharts> = ref(getStoredCharts())
const chartUuids: Ref<string[]> = ref(getUuids())

watch(() => store.chart, () => {
  updateChartList()
})

function getChartLabel(uuid: string) {
  const chart = charts.value[uuid]

  return chart?.data?.title || `Untitled (${new Date(chart?.timestamp).toUTCString()})`
}

function sortUuids(uuidArr: string[]) {
  return uuidArr.toSorted((a, b) => getChartLabel(a).localeCompare(getChartLabel(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  }))
}

function updateChartList() {
  activeChartUuid.value = getActiveChartUuid()
  charts.value = getStoredCharts()
  chartUuids.value = sortUuids(getUuids())
}

function changeChart(event: Event) {
  const uuid = (event.target as HTMLFormElement).value

  const newActiveChart = setActiveChart(uuid)

  activeChartUuid.value = uuid

  store.setEntireChart(newActiveChart.data)
}
</script>

<template>
  <div>
    <select
      id="chart-switcher"
      name="chart-switcher"
      @change="changeChart"
    >
      <option
        v-for="uuid in chartUuids"
        :key="uuid"
        :value="uuid"
        :selected="uuid === activeChartUuid"
      >
        {{ getChartLabel(uuid) }}
      </option>
    </select>
  </div>
</template>

<style>
#chart-switcher {
  width: 140px;
  color: #000000;
  appearance: none;
}
</style>
