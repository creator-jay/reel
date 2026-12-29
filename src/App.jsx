import React, { useEffect, useState } from 'react'
import { api, list, full, poster, year, rating } from './lib/api.js'
import { isLicensed } from './lib/licensed.js'
import MediaCard from './components/MediaCard.jsx'
import Player from './components/Player.jsx'
import SeasonPicker from './components/SeasonPicker.jsx'
import Spotlight from './components/Spotlight.jsx'
import Account from './pages/Account.jsx'
import { supabase } from './lib/supabase.js'
import { read, write, setSaved, syncList } from './lib/store.js'
import s from './App.module.css'

const NAV = [
  ['', 'Home', 'M3 11l9-8 9 8M5 10v10h14V10'],
  ['movies', 'Movies', 'M4 6h16v12H4zM4 10h16'],
  ['series', 'Series', 'M3 8h18v11H3zM8 4l4 4 4-4'],
  ['search', 'Search', 'M11 4a7 7 0 110 14 7 7 0 010-14zM16 16l5 5'],
  ['list', 'My List', 'M6 3h12v18l-6-4-6 4z'],
]
const typeOf = (i, t) => t || i.media_type || (i.title ? 'movie' : 'tv')
const open = (i, t) => { location.hash = `/title/${typeOf(i, t)}/${i.id}` }
const slim = (i, type) => ({ id: i.id, media_type: type, title: i.title, name: i.name, poster_path: i.poster_path, release_date: i.release_date, first_air_date: i.first_air_date, vote_average: i.vote_average })

function useLoad(fn, key) {
  const [state, set] = useState({ loading: true })
  useEffect(() => {
    let live = true
    set({ loading: true, key })
    fn().then(data => live && set({ data, key })).catch(e => live && set({ error: e.message, key }))
    return () => { live = false }
  }, [key])
  return state.key === key ? state : { loading: true }
}

const Note = ({ children }) => <p className={s.notice}>{children}</p>
const Cards = ({ items, type, row }) => (
  <div className={row ? s.row : s.grid}>
    {items.map(i => <div key={`${typeOf(i, type)}${i.id}`}><MediaCard item={i} type={typeOf(i, type)} onSelect={x => open(x, type)} /></div>)}
  </div>
)

function Row({ title, path, type, hero }) {
  const { data, error } = useLoad(() => list(path), path)
  if (error) return <Note>{title}: {error}</Note>
  const items = data?.results || []
  return (
    <>
      {hero && <Spotlight item={items[0]} onSelect={x => open(x, type)} />}
      <h2 className={s.heading}>{title}</h2>
      {data ? <Cards items={items} type={type} row /> : <p className={s.muted}>Loading…</p>}
    </>
  )
}

function Home() {
  const recent = read('reel:recent')
  return (
    <>
      <Row hero title="Trending movies" path="/trending/movie/week" type="movie" />
      {recent.length > 0 && <><h2 className={s.heading}>Recently viewed</h2><Cards items={recent} row /></>}
      <Row title="Trending series" path="/trending/tv/week" type="tv" />
      <Row title="Now in cinemas" path="/movie/now_playing" type="movie" />
      <Row title="Top rated movies" path="/movie/top_rated" type="movie" />
      <Row title="Popular series" path="/tv/popular" type="tv" />
      <Row title="Documentaries" path="/discover/movie?with_genres=99" type="movie" />
    </>
  )
}

function Browse({ type }) {
  const [genre, setGenre] = useState('')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState([])
  const genres = useLoad(() => list(`/genre/${type}/list`), type)
  const res = useLoad(() => list(`/discover/${type}`, { page, sort_by: 'popularity.desc', ...(genre && { with_genres: genre }) }), `${genre}:${page}`)
  useEffect(() => {
    if (res.data) setItems(old => (page === 1 ? res.data.results : [...old, ...res.data.results.filter(r => !old.some(o => o.id === r.id))]))
  }, [res.data])
  return (
    <>
      <h1 className={s.heading}>{type === 'movie' ? 'Movies' : 'Series'}</h1>
      <select className={s.field} aria-label="Genre" value={genre} onChange={e => { setGenre(e.target.value); setPage(1); setItems([]) }}>
        <option value="">All genres</option>
        {genres.data?.genres.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      <Cards items={items} type={type} />
      {res.error && <Note>{res.error}</Note>}
      {res.loading ? <p className={s.muted}>Loading…</p> : res.data?.total_pages > page && <button className={s.action} onClick={() => setPage(page + 1)}>Load more</button>}
    </>
  )
}

function Search() {
  const [q, setQ] = useState('')
  const [term, setTerm] = useState('')
  useEffect(() => { const t = setTimeout(() => setTerm(q.trim()), 400); return () => clearTimeout(t) }, [q])
  const res = useLoad(() => (term ? list('/search/multi', { query: term }) : Promise.resolve({ results: [] })), term)
  const items = (res.data?.results || []).filter(i => i.media_type !== 'person')
  return (
    <>
      <input autoFocus className={s.field} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search movies and series" aria-label="Search" />
      <Cards items={items} />
      {term && res.data && !items.length && <p className={s.muted}>No results for “{term}”.</p>}
      {res.error && <Note>{res.error}</Note>}
    </>
  )
}

function Title({ type, id }) {
  const { data: d, error } = useLoad(() => full(type, id), `${type}:${id}`)
  const [saved, mark] = useState(() => read('reel:list').some(i => i.id === Number(id) && i.media_type === type))
  const [trailer, setTrailer] = useState(false)
  const [episode, setEpisode] = useState(null)
  const [copied, setCopied] = useState(false)
  const [problem, setProblem] = useState('')
  useEffect(() => {
    if (!d) return
    document.title = `${d.title || d.name} · Reel`
    write('reel:recent', [slim(d, type), ...read('reel:recent').filter(i => !(i.id === d.id && i.media_type === type))].slice(0, 12))
    return () => { document.title = 'Reel · Discover' }
  }, [d])
  if (error) return <Note>{error}</Note>
  if (!d) return <p className={s.muted}>Loading…</p>
  const name = d.title || d.name
  const video = d.videos?.results.find(v => v.site === 'YouTube' && v.type === 'Trailer')
  const toggle = () => {
    mark(!saved)
    setSaved(slim(d, type), !saved).catch(() => setProblem('Saved on this device only. Your account couldn’t be updated.'))
  }
  const share = () => (navigator.share
    ? navigator.share({ title: name, url: location.href })
    : navigator.clipboard.writeText(location.href).then(() => setCopied(true))
  )?.catch(() => {})
  return (
    <>
      {d.backdrop_path && <img className={s.backdrop} src={poster(d.backdrop_path, 'w1280')} alt="" />}
      <h1 className={s.title}>{name}</h1>
      <p className={s.muted}>{[year(d.release_date || d.first_air_date), rating(d.vote_average) && `★ ${rating(d.vote_average)}`, d.runtime ? `${d.runtime} min` : '', d.genres?.map(g => g.name).join(', ')].filter(Boolean).join(' · ')}</p>
      <p>{d.overview}</p>
      <div className={s.actions}>
        {video && <button className={s.action} onClick={() => setTrailer(!trailer)}>{trailer ? 'Close trailer' : 'Watch trailer'}</button>}
        <button className={s.action} onClick={toggle} aria-pressed={saved}>{saved ? '✓ In My List' : '+ My List'}</button>
        <button className={s.action} onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
      </div>
      {problem && <Note>{problem}</Note>}
      {trailer && <iframe className={s.video} src={`https://www.youtube-nocookie.com/embed/${video.key}`} title={`${name} trailer`} allow="fullscreen; encrypted-media; picture-in-picture" />}
      {type === 'movie' ? <Player type={type} id={d.id} title={name} /> : (
        <>
          {!isLicensed(`tv:${d.id}`) && !episode && <Player type={type} id={d.id} title={name} />}
          <SeasonPicker show={d} onPlay={(season, ep) => setEpisode({ season, ep })} />
          {episode && <Player type={type} id={d.id} title={`${name} · S${episode.season}E${episode.ep}`} licenceKey={`tv:${d.id}:${episode.season}:${episode.ep}`} />}
        </>
      )}
      {d.credits?.cast.length > 0 && <p><strong>Cast:</strong> {d.credits.cast.slice(0, 8).map(c => c.name).join(', ')}</p>}
      {d.similar?.results.length > 0 && <><h2 className={s.heading}>More like this</h2><Cards items={d.similar.results} type={type} row /></>}
    </>
  )
}

function MyList() {
  const items = read('reel:list')
  return (
    <>
      <h1 className={s.heading}>My List</h1>
      {items.length ? <Cards items={items} /> : <p className={s.muted}>Nothing saved yet. Open a title and tap “+ My List”.</p>}
    </>
  )
}

const About = () => (
  <>
    <h1 className={s.heading}>About and privacy</h1>
    <p>Reel helps you discover movies and series and find where to watch them. It plays only titles it has permission to show.</p>
    <p>Recently viewed stays in your browser. My List does too, unless you sign in: then your email and saved titles are stored with Supabase. Our data and video providers receive normal web requests and apply their own privacy policies.</p>
    <h2 className={s.heading}>Credits</h2>
    <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">
      <img src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg" alt="TMDB logo" width="80" />
    </a>
    <p className={s.muted}>This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability by JustWatch.</p>
  </>
)

export default function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const change = () => { setHash(location.hash); window.scrollTo(0, 0) }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  const [user, setUser] = useState(null)
  const [synced, setSynced] = useState(0)
  const [syncError, setSyncError] = useState('')
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user || null))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (user) syncList().then(() => { setSynced(n => n + 1); setSyncError('') }).catch(() => setSyncError('Couldn’t sync My List with your account.'))
  }, [user?.id])
  const [page = '', type, id] = hash.replace(/^#\/?/, '').split('/')
  const pages = {
    '': <Home />,
    movies: <Browse key="m" type="movie" />,
    series: <Browse key="t" type="tv" />,
    search: <Search />,
    list: <MyList key={synced} />,
    account: <Account user={user} />,
    about: <About />,
    title: <Title key={`${type}${id}`} type={type} id={id} />,
  }
  return (
    <div className={s.app}>
      <header className={s.header}>
        <a className={s.logo} href="#/" aria-label="Reel home"><img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Reel" /></a>
        <nav className={s.nav} aria-label="Main">
          {NAV.map(([key, label, icon]) => (
            <a key={key} href={`#/${key}`} className={`${s.tab} ${page === key ? s.active : ''}`} aria-current={page === key ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg><span>{label}</span>
            </a>
          ))}
        </nav>
      </header>
      <main className={s.main}>
        {syncError && <Note>{syncError}</Note>}
        {pages[page] || <Note>Page not found. <a href="#/">Go home</a></Note>}
      </main>
      <footer className={s.footer}>
        <p>© {new Date().getFullYear()} Reel · <a href="#/account">{user ? 'Account' : 'Sign in'}</a> · <a href="#/about">About and privacy</a></p>
              </footer>
    </div>
  )
}
