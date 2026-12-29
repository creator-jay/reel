import { supabase } from './supabase.js'

export const read = k => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }
export const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage blocked */ } }
const table = () => supabase.from('reel_list')
const row = i => ({ media_type: i.media_type, tmdb_id: i.id, item: i })

// After sign-in: upload titles saved on this device, then use the account's list.
export async function syncList() {
  const local = read('reel:list')
  if (local.length) {
    const { error } = await table().upsert(local.map(row), { onConflict: 'user_id,media_type,tmdb_id', ignoreDuplicates: true })
    if (error) throw error
  }
  const { data, error } = await table().select('item').order('created_at', { ascending: false })
  if (error) throw error
  write('reel:list', data.map(r => r.item))
}

export async function setSaved(item, on) {
  const rest = read('reel:list').filter(i => !(i.id === item.id && i.media_type === item.media_type))
  write('reel:list', on ? [item, ...rest] : rest)
  if (!supabase || !(await supabase.auth.getSession()).data.session) return
  const { error } = on
    ? await table().upsert(row(item), { onConflict: 'user_id,media_type,tmdb_id' })
    : await table().delete().match({ media_type: item.media_type, tmdb_id: item.id })
  if (error) throw error
}
