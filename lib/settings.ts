import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function getSetting(key: string) {
  const { data } = await supabase
    .from('cethosweb_settings')
    .select('value')
    .eq('key', key)
    .single()
  return data?.value
}

export async function getTrackingSettings() {
  const { data } = await supabase
    .from('cethosweb_settings')
    .select('key, value')
    .in('key', ['gtm', 'ga4', 'google_ads'])

  return data?.reduce((acc, row) => {
    acc[row.key] = row.value
    return acc
  }, {} as Record<string, any>) || {}
}
