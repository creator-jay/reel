import React, { useEffect, useRef, useState } from 'react'
import { api, year, rating } from '../lib/api.js'
import MediaGrid from '../components/MediaGrid.jsx'
import Player from '../components/Player.jsx'
import Spotlight from '../components/Spotlight.jsx'
import styles from './Page.module.css'

export default function Movies() {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  const detailRef = useRef(null)

  // The details panel sits above the grid, so bring it into view after a tap.
  useEffect(() => {
    if (selected) detailRef.current?.scrollIntoView({ block: 'start' })
  }, [selected])

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    const req = submitted ? api.search('movie', submitted) : api.trending('movie')
    req
      .then(d => live && setItems(d.results || []))
      .catch(e => live && setError(e.message))
      .finally(() => live && setLoading(false))
    return () => { live = false }
  }, [submitted])

  function onSubmit(e) {
    e.preventDefault()
    setSelected(null)
    setSubmitted(query.trim())
  }

  return (
    <div>
      <form className={styles.searchRow} onSubmit={onSubmit}>
        <input
          className={styles.input}
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search movies"
          aria-label="Search movies"
        />
        <button className={styles.btn} type="submit">Search</button>
      </form>

      {selected && (
        <section ref={detailRef} className={styles.detail}>
          <h2>{selected.title}</h2>
          <div className={styles.meta}>
            {year(selected.release_date)}{rating(selected.vote_average) ? ` · ★ ${rating(selected.vote_average)}` : ''}
          </div>
          {selected.overview && <p className={styles.overview}>{selected.overview}</p>}
          <Player key={selected.id} type="movie" id={selected.id} title={selected.title} />
        </section>
      )}

      {!submitted && !loading && !error && <Spotlight item={items[0]} onSelect={setSelected} />}

      <p className={styles.label}>{submitted ? `Results for “${submitted}”` : 'Trending this week'}</p>
      <MediaGrid
        items={items}
        type="movie"
        loading={loading}
        error={error}
        onSelect={setSelected}
        selectedId={selected?.id}
      />
    </div>
  )
}
