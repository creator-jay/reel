// TMDB requests. The key comes from .env (VITE_TMDB_KEY).
// Note: VITE_ variables are visible in the browser. For a public launch,
// move these calls behind a small server that holds the key.
const KEY = import.meta.env.VITE_TMDB_KEY
const REGION = (import.meta.env.VITE_REGION || 'US').toUpperCase()
const BASE = 'https://api.themoviedb.org/3'
const IMG = 'https://image.tmdb.org/t/p/'

async function get(path, params = {}) {
  if (!KEY) throw new Error('Missing VITE_TMDB_KEY. Add it to your .env file.')
  // TMDB issues two credentials: a short API key and a long read access token (JWT).
  const isToken = KEY.startsWith('eyJ')
  const qs = new URLSearchParams(isToken ? params : { api_key: KEY, ...params })
  const res = await fetch(`${BASE}${path}?${qs}`, isToken ? { headers: { Authorization: `Bearer ${KEY}` } } : undefined)
  if (!res.ok) throw new Error(`TMDB request failed (${res.status})`)
  return res.json()
}

export const api = {
  trending: type => get(`/trending/${type}/week`),
  search: (type, query) => get(`/search/${type}`, { query }),
  details: (type, id) => get(`/${type}/${id}`),
  season: (id, n) => get(`/tv/${id}/season/${n}`),
  providers: (type, id) => get(`/${type}/${id}/watch/providers`),
}

export const poster = (path, size = 'w342') => (path ? `${IMG}${size}${path}` : null)
export const still = path => (path ? `${IMG}w300${path}` : null)
export const logo = path => (path ? `${IMG}w45${path}` : null)
export const year = date => (date || '').slice(0, 4)
export const rating = r => (r ? Number(r).toFixed(1) : null)

// Returns availability for the configured region, or null if none is listed.
export function providersFor(data) {
  const r = data?.results?.[REGION]
  if (!r) return null
  return {
    flatrate: r.flatrate || [],
    rent: r.rent || [],
    buy: r.buy || [],
    link: r.link,
  }
}

export const list = (path, params) => get(path, params)
export const full = (type, id) => get(`/${type}/${id}`, { append_to_response: 'videos,credits,similar' })
