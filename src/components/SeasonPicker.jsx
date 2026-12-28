import React, { useEffect, useState } from 'react'
import { api, still } from '../lib/api.js'
import styles from './SeasonPicker.module.css'

export default function SeasonPicker({ show, onPlay }) {
  const [seasons, setSeasons] = useState([])
  const [active, setActive] = useState(null)
  const [episodes, setEpisodes] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let live = true
    setStatus('loading')
    api.details('tv', show.id)
      .then(d => {
        if (!live) return
        const list = (d.seasons || []).filter(s => s.season_number > 0)
        setSeasons(list)
        setActive(list[0]?.season_number ?? null)
        if (!list.length) setStatus('empty')
      })
      .catch(() => live && setStatus('error'))
    return () => { live = false }
  }, [show.id])

  useEffect(() => {
    if (active == null) return
    let live = true
    setStatus('loading')
    api.season(show.id, active)
      .then(d => { if (live) { setEpisodes(d.episodes || []); setStatus('ready') } })
      .catch(() => live && setStatus('error'))
    return () => { live = false }
  }, [show.id, active])

  if (status === 'error') return <p className={styles.muted}>Couldn’t load seasons. Try again in a moment.</p>
  if (status === 'empty') return <p className={styles.muted}>No seasons listed for this series.</p>

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs} role="tablist" aria-label="Seasons">
        {seasons.map(s => (
          <button
            key={s.season_number}
            role="tab"
            aria-selected={active === s.season_number}
            className={`${styles.tab} ${active === s.season_number ? styles.activeTab : ''}`}
            onClick={() => setActive(s.season_number)}
          >
            S{s.season_number}
          </button>
        ))}
      </div>

      {status === 'loading' ? (
        <div className={styles.grid} aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className={styles.skeleton} />)}
        </div>
      ) : episodes.length ? (
        <div className={styles.grid}>
          {episodes.map(ep => (
            <button key={ep.episode_number} className={styles.ep} onClick={() => onPlay(active, ep.episode_number)}>
              <div className={styles.thumb}>
                {still(ep.still_path) ? <img src={still(ep.still_path)} alt="" loading="lazy" /> : <span>▶</span>}
              </div>
              <div className={styles.epInfo}>
                <span className={styles.epNum}>E{ep.episode_number}</span>
                <span className={styles.epName}>{ep.name}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <p className={styles.muted}>No episodes listed for this season.</p>
      )}
    </div>
  )
}
