import React, { useEffect, useRef, useState } from 'react'
import { api, year, rating } from '../lib/api.js'
import MediaGrid from '../components/MediaGrid.jsx'
import Player from '../components/Player.jsx'
import SeasonPicker from '../components/SeasonPicker.jsx'
import Spotlight from '../components/Spotlight.jsx'
import styles from './Page.module.css'

export default function TV() {
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [show, setShow] = useState(null)
  const [episode, setEpisode] = useState(null)

  const detailRef = useRef(null)

  // The details panel sits above the grid, so bring it into view after a tap.
  useEffect(() => {
    if (show) detailRef.current?.scrollIntoView({ block: 'start' })
  }, [show])

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    const req = submitted ? api.search('tv', submitted) : api.trending('tv')
    req
      .then(d => live && setItems(d.results || []))
      .catch(e => live && setError(e.message))
      .finally(() => live && setLoading(false))
    return () => { live = false }
  }, [submitted])

  function onSubmit(e) {
    e.preventDefault()
    setShow(null)
    setEpisode(null)
    setSubmitted(query.trim())
  }

  function pickShow(item) {
    setShow(item)
    setEpisode(null)
  }

  return (
    <div>
      <form className={styles.searchRow} onSubmit={onSubmit}>
        <input
          className={styles.input}
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search series"
          aria-label="Search series"
        />
        <button className={styles.btn} type="submit">Search</button>
      </form>

      {show && (
        <section ref={detailRef} className={styles.detail}>
          <h2>{show.name}</h2>
          <div className={styles.meta}>
            {year(show.first_air_date)}{rating(show.vote_average) ? ` · ★ ${rating(show.vote_average)}` : ''}
          </div>
          {show.overview && <p className={styles.overview}>{show.overview}</p>}

          <SeasonPicker key={show.id} show={show} onPlay={(season, ep) => setEpisode({ season, ep })} />

          {episode && (
            <Player
              type="tv"
              id={show.id}
              title={`${show.name} · S${episode.season}E${episode.ep}`}
              licenceKey={`tv:${show.id}:${episode.season}:${episode.ep}`}
            />
          )}
        </section>
      )}

      {!submitted && !loading && !error && <Spotlight item={items[0]} onSelect={pickShow} />}

      <p className={styles.label}>{submitted ? `Results for “${submitted}”` : 'Trending this week'}</p>
      <MediaGrid
        items={items}
        type="tv"
        loading={loading}
        error={error}
        onSelect={pickShow}
        selectedId={show?.id}
      />
    </div>
  )
}
