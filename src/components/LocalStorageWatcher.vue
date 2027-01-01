<script setup lang="ts">
import type { StoredCharts } from '../types'
import { onMounted, watch } from 'vue'
import { useAccountStore } from '../account'
import { getSupabaseErrorMessage } from '../api/supabase'
import { initializeFirstRun } from '../helpers/chart'
import {
  appendChart,
  getActiveChart,
  getActiveChartUuid,
  getNewestChartUuid,
  getStoredCharts,
  localStorageMigrations,
  setActiveChart,
  setStoredCharts,
  updateStoredChart,
} from '../helpers/localStorage'
import { useStore } from '../store'

const store = useStore()
const account = useAccountStore()

let syncTimer: number | undefined
let syncQueue = Promise.resolve()

function getGuestCharts(): StoredCharts {
  const savedCharts = localStorage.getItem('guestChartsBackup')

  return savedCharts
    ? JSON.parse(savedCharts) as StoredCharts
    : getStoredCharts()
}

function mergeCharts(localCharts: StoredCharts, accountCharts: StoredCharts): StoredCharts {
  const merged = { ...accountCharts }

  Object.entries(localCharts).forEach(([uuid, localChart]) => {
    const accountChart = merged[uuid]

    if (!accountChart || localChart.timestamp > accountChart.timestamp)
      merged[uuid] = localChart
  })

  return merged
}

async function loadAccountCharts(userId: string) {
  account.chartsInitialized = false
  account.syncError = ''

  try {
    if (localStorage.getItem('guestChartsBackup') === null) {
      localStorage.setItem('guestChartsBackup', JSON.stringify(getStoredCharts()))
      localStorage.setItem('guestActiveChartBackup', getActiveChartUuid() || '')
    }

    const guestCharts = getGuestCharts()
    const accountCharts = await account.getSavedCharts()

    if (account.user?.id !== userId)
      return

    account.setSyncedChartIds(Object.keys(accountCharts))
    const merged = mergeCharts(guestCharts, accountCharts)
    setStoredCharts(merged)

    let activeUuid = getActiveChartUuid()

    if (!merged[activeUuid]) {
      activeUuid = getNewestChartUuid()
      setActiveChart(activeUuid)
    }

    const activeChart = getActiveChart()

    if (activeChart)
      store.setEntireChart(activeChart.data)

    await account.saveCharts(merged)

    if (account.user?.id === userId)
      account.chartsInitialized = true
  }
  catch (error) {
    account.syncError = getSupabaseErrorMessage(error, 'Could not load or save your charts.')
  }
}

function restoreGuestCharts() {
  const savedCharts = localStorage.getItem('guestChartsBackup')

  if (savedCharts !== null) {
    const charts = JSON.parse(savedCharts) as StoredCharts
    setStoredCharts(charts)

    const savedActiveUuid = localStorage.getItem('guestActiveChartBackup') || ''
    const activeUuid = charts[savedActiveUuid] ? savedActiveUuid : getNewestChartUuid()
    const activeChart = setActiveChart(activeUuid)

    if (activeChart)
      store.setEntireChart(activeChart.data)
  }

  localStorage.removeItem('guestChartsBackup')
  localStorage.removeItem('guestActiveChartBackup')
}

function scheduleCloudSave() {
  if (!account.user || !account.chartsInitialized)
    return

  window.clearTimeout(syncTimer)
  syncTimer = window.setTimeout(() => {
    syncQueue = syncQueue
      .then(() => {
        if (account.user && account.chartsInitialized)
          return account.saveCharts(getStoredCharts())
      })
      .catch((error: unknown) => {
        account.syncError = getSupabaseErrorMessage(error, 'Could not save your charts to your account.')
      })
  }, 400)
}

window.addEventListener('stored-charts-change', scheduleCloudSave)

watch(() => account.user?.id, async (userId, previousUserId) => {
  if (userId) {
    await loadAccountCharts(userId)
  }
  else if (previousUserId) {
    account.chartsInitialized = false
    restoreGuestCharts()
  }
})

onMounted(async () => {
  localStorageMigrations()

  const activeChart = getActiveChart()

  if (activeChart) {
    store.setEntireChart(activeChart.data)
  }
  else {
    initializeFirstRun()
    store.setEntireChart(getActiveChart().data)
  }

  try {
    await account.initialize()
  }
  catch {
    // The account tab displays the authentication error; local chart editing remains available.
  }
})

store.$subscribe((mutation, state) => {
  const activeChartUuid = getActiveChartUuid()
  const activeChart = getActiveChart()

  if (activeChart) {
    const updatedChart = {
      ...activeChart,
      timestamp: Date.now(),
      data: state.chart,
    }

    updateStoredChart(updatedChart, activeChartUuid)
  }
  else {
    const newUuid = appendChart({
      timestamp: new Date().getTime(),
      data: state.chart,
    })

    setActiveChart(newUuid)
  }
})
</script>

<template>
  <slot />
</template>
