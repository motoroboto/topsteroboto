import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export function getSupabaseErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error)
    return error.message

  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    const code = 'code' in error && typeof error.code === 'string' ? error.code : ''

    if (code === 'PGRST205' || code === '42P01')
      return 'Supabase cannot find public.saved_charts. Run supabase/schema.sql in your Supabase SQL Editor.'

    if (code === '42501')
      return `Supabase denied access to saved_charts: ${error.message} Check the authenticated table grants and row-level security policies.`

    return error.message
  }

  return fallback
}
