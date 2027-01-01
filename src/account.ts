import type { User } from '@supabase/supabase-js'
import type { StoredChart, StoredCharts } from './types'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getSupabaseErrorMessage, isSupabaseConfigured, supabase } from './api/supabase'

export const useAccountStore = defineStore('account', () => {
  const user = ref<User | null>(null)
  const initialized = ref(false)
  const chartsInitialized = ref(false)
  const syncError = ref('')
  let syncedChartIds = new Set<string>()

  async function initialize() {
    if (!supabase) {
      initialized.value = true
      return
    }

    try {
      const { data, error } = await supabase.auth.getSession()

      if (error)
        throw error

      user.value = data.session?.user ?? null
      supabase.auth.onAuthStateChange((_event, session) => {
        const nextUser = session?.user ?? null

        if (nextUser?.id !== user.value?.id)
          chartsInitialized.value = false

        user.value = nextUser
      })
    }
    catch (error) {
      syncError.value = getSupabaseErrorMessage(error, 'Could not check the sign-in status.')
      throw error
    }
    finally {
      initialized.value = true
    }
  }

  async function signIn(email: string, password: string) {
    if (!supabase)
      throw new Error('Supabase is not configured.')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error)
      throw error
  }

  async function signUp(email: string, password: string) {
    if (!supabase)
      throw new Error('Supabase is not configured.')

    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error)
      throw error

    return Boolean(data.session)
  }

  async function signOut() {
    if (!supabase)
      throw new Error('Supabase is not configured.')

    const { error } = await supabase.auth.signOut()

    if (error)
      throw error
  }

  async function getSavedCharts(): Promise<StoredCharts> {
    if (!supabase || !user.value)
      throw new Error('You must be signed in to load saved charts.')

    const { data, error } = await supabase
      .from('saved_charts')
      .select('id, chart')

    if (error)
      throw error

    return Object.fromEntries(data.map(row => [row.id, row.chart as StoredChart]))
  }

  function setSyncedChartIds(ids: string[]) {
    syncedChartIds = new Set(ids)
  }

  async function saveCharts(charts: StoredCharts) {
    const userId = user.value?.id

    if (!supabase || !userId)
      return

    const chartIds = Object.keys(charts)
    const rows = chartIds.map(id => ({
      user_id: userId,
      id,
      chart: charts[id],
    }))

    if (rows.length) {
      const { error } = await supabase
        .from('saved_charts')
        .upsert(rows, { onConflict: 'user_id,id' })

      if (error)
        throw error
    }

    const removedIds = [...syncedChartIds].filter(id => !charts[id])

    if (removedIds.length) {
      const { error } = await supabase
        .from('saved_charts')
        .delete()
        .in('id', removedIds)

      if (error)
        throw error
    }

    syncedChartIds = new Set(chartIds)
    syncError.value = ''
  }

  return {
    user,
    initialized,
    chartsInitialized,
    syncError,
    configured: isSupabaseConfigured,
    initialize,
    signIn,
    signUp,
    signOut,
    getSavedCharts,
    setSyncedChartIds,
    saveCharts,
  }
})
