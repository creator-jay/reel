import React, { useState } from 'react'
import Movies from './pages/Movies.jsx'
import TV from './pages/TV.jsx'
import styles from './App.module.css'

const TABS = [
  { id: 'movies', label: 'Movies', icon: 'M4 6h16v12H4zM4 10h16' },
  { id: 'tv', label: 'Series', icon: 'M3 8h18v11H3zM8 4l4 4 4-4' },
]

export default function App() {
  const [tab, setTab] = useState('movies')
  const hasKey = Boolean(import.meta.env.VITE_TMDB_KEY)

  return (
    <div className={styles.app}>
      <div className={styles.marquee} aria-hidden="true" />
      <header className={styles.header}>
        <button className={styles.logo} onClick={() => setTab('movies')} aria-label="Reel home">
          Reel<span className={styles.dot}>.</span>
        </button>
        <span className={styles.badge} aria-hidden="true">✦ Happy New Year ✦</span>
        <nav className={styles.nav} aria-label="Main">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`${styles.tab} ${tab === t.id ? styles.active : ''}`}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className={styles.main}>
        {!hasKey && (
          <div className={styles.notice} role="alert">
            Add your TMDB key to a <code>.env</code> file (see <code>.env.example</code>) to load titles.
          </div>
        )}
        {tab === 'movies' ? <Movies /> : <TV />}
      </main>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} Reel. Film and series data from TMDB. Availability data from JustWatch.</p>
      </footer>
    </div>
  )
}
